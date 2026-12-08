using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_ChatBot : IService_ChatBot
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly HttpClient _httpClient;
        private readonly ILogger<Service_ChatBot> _logger;
        private readonly IChatRealtimeNotifier? _realtimeNotifier;

        public Service_ChatBot(
            AppDbContext context,
            IConfiguration configuration,
            HttpClient httpClient,
            ILogger<Service_ChatBot> logger,
            IChatRealtimeNotifier? realtimeNotifier = null)
        {
            _context = context;
            _configuration = configuration;
            _httpClient = httpClient;
            _logger = logger;
            _realtimeNotifier = realtimeNotifier;
        }

        public async Task<DTO_ChatBotResponse> ProcessMessageAsync(DTO_ChatBotRequest request, Guid? userId = null, string? ipAddress = null)
        {
            var hasImage = !string.IsNullOrWhiteSpace(request.ImageBase64);
            if (string.IsNullOrWhiteSpace(request.Message) && !hasImage)
            {
                return new DTO_ChatBotResponse
                {
                    Reply = "Xin chào! Bạn có câu hỏi nào về cây trồng, đất, phân bón hay muốn gửi ảnh lá cây để mình chẩn đoán bệnh không?"
                };
            }

            if (string.IsNullOrWhiteSpace(request.Message) && hasImage)
            {
                request.Message = "Hãy quan sát kỹ hình ảnh cây/lá này, chẩn đoán bệnh hoặc dấu hiệu thiếu dinh dưỡng và gợi ý cách xử lý kèm sản phẩm phù hợp.";
            }

            // 1. Đảm bảo có dữ liệu tri thức nội bộ mẫu nếu bảng trống
            await SeedDefaultKnowledgeIfEmptyAsync();

            // 2. Lấy API Key từ SystemSettings -> appsettings.json -> Environment Variable
            var apiKey = await ResolveGeminiApiKeyAsync();
            var model = _configuration["Gemini:Model"] ?? "gemini-3.5-flash-lite";
            var baseUrl = _configuration["Gemini:BaseUrl"] ?? "https://generativelanguage.googleapis.com/v1beta";

            // 3. RAG: Tìm kiếm bài viết Cẩm nang nội bộ (KnowledgeBases) và sản phẩm của cửa hàng (Ưu tiên số 1)
            var matchedDocs = await SearchRelevantKnowledgeBasesAsync(request.Message);
            var matchedProducts = await SearchRelevantProductsAsync(
                hasImage ? $"{request.Message} dầu neem trichoderma nấm bệnh phân bón sâu rệp vàng lá" : request.Message);

            var sources = BuildInternalSources(matchedDocs);

            // Nếu chưa có API key, thông báo hướng dẫn người dùng cấu hình
            if (string.IsNullOrWhiteSpace(apiKey) || apiKey == "YOUR_GEMINI_API_KEY")
            {
                var fallbackReply = BuildFallbackKnowledgeReply(request.Message, matchedDocs, matchedProducts);
                return new DTO_ChatBotResponse
                {
                    Reply = fallbackReply,
                    Sources = sources,
                    RecommendedProducts = matchedProducts,
                    UsedInternalKnowledge = matchedDocs.Any(),
                    UsedGoogleSearch = false,
                    SuggestedFollowUps = new List<string>
                    {
                        "Cách khắc phục cây Monstera bị vàng lá?",
                        "Kỹ thuật gieo hạt giống cà chua bi",
                        "Chính sách bảo hành thiết bị tưới tự động"
                    }
                };
            }

            // 4. Chuẩn bị payload gọi Gemini API: bật Google Search nếu người dùng đang bật chế độ Internet (nhưng luôn ưu tiên dữ liệu nội bộ trong trang trước)
            var endpoint = $"{baseUrl}/models/{model}:generateContent?key={apiKey}";
            var enableSearch = request.EnableWebSearch ?? true;
            var geminiPayload = BuildGeminiPayload(request, matchedDocs, matchedProducts, enableSearch);

            string replyText = string.Empty;
            bool usedGoogleSearch = false;

            try
            {
                var jsonContent = new StringContent(
                    JsonSerializer.Serialize(geminiPayload),
                    Encoding.UTF8,
                    "application/json"
                );

                var response = await _httpClient.PostAsync(endpoint, jsonContent);

                if (!response.IsSuccessStatusCode)
                {
                    var errorBody = await response.Content.ReadAsStringAsync();
                    _logger.LogWarning("Gemini API call failed with status {StatusCode}: {ErrorBody}", response.StatusCode, errorBody);

                    // Nếu lỗi do tools (Google Search không được hỗ trợ ở gói/khu vực), retry không có tools
                    if (enableSearch)
                    {
                        _logger.LogInformation("Retrying Gemini call without googleSearch tool...");
                        geminiPayload.Remove("tools");
                        var retryJsonContent = new StringContent(
                            JsonSerializer.Serialize(geminiPayload),
                            Encoding.UTF8,
                            "application/json"
                        );
                        response = await _httpClient.PostAsync(endpoint, retryJsonContent);
                    }
                }

                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    using var doc = JsonDocument.Parse(responseJson);

                    if (doc.RootElement.TryGetProperty("candidates", out var candidates) && candidates.GetArrayLength() > 0)
                    {
                        var firstCandidate = candidates[0];

                        // Lấy text trả về
                        if (firstCandidate.TryGetProperty("content", out var contentElem) &&
                            contentElem.TryGetProperty("parts", out var partsElem) &&
                            partsElem.GetArrayLength() > 0)
                        {
                            var sb = new StringBuilder();
                            foreach (var part in partsElem.EnumerateArray())
                            {
                                if (part.TryGetProperty("text", out var textVal))
                                {
                                    sb.Append(textVal.GetString());
                                }
                            }
                            replyText = sb.ToString();
                        }

                        // Lấy Grounding Metadata (nguồn tìm kiếm internet từ Google Search)
                        if (firstCandidate.TryGetProperty("groundingMetadata", out var groundingMeta))
                        {
                            if (groundingMeta.TryGetProperty("groundingChunks", out var chunksElem))
                            {
                                foreach (var chunk in chunksElem.EnumerateArray())
                                {
                                    if (chunk.TryGetProperty("web", out var webElem))
                                    {
                                        var webTitle = webElem.TryGetProperty("title", out var tVal) ? tVal.GetString() : "Nguồn trực tuyến";
                                        var webUri = webElem.TryGetProperty("uri", out var uVal) ? uVal.GetString() : null;

                                        if (!string.IsNullOrWhiteSpace(webUri) && !sources.Any(s => s.Url == webUri))
                                        {
                                            sources.Add(new DTO_ChatSource
                                            {
                                                Type = "web",
                                                Title = string.IsNullOrWhiteSpace(webTitle) ? "Trang web tham khảo" : webTitle,
                                                Url = webUri
                                            });
                                            usedGoogleSearch = true;
                                        }
                                    }
                                }
                            }

                            if (groundingMeta.TryGetProperty("webSearchQueries", out var queriesElem) && queriesElem.GetArrayLength() > 0)
                            {
                                usedGoogleSearch = true;
                            }
                        }
                    }
                }
                else
                {
                    var errorBody = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Gemini API call permanently failed: {Error}", errorBody);
                    replyText = BuildFallbackKnowledgeReply(request.Message, matchedDocs, matchedProducts, (int)response.StatusCode);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Exception while calling Gemini API");
                replyText = BuildFallbackKnowledgeReply(request.Message, matchedDocs, matchedProducts);
            }

            // Tách các câu hỏi gợi ý từ reply
            var followUps = ExtractFollowUpQuestions(ref replyText);

            await SaveConversationTurnAsync(request.SessionToken, userId, ipAddress, request.Message, replyText);

            return new DTO_ChatBotResponse
            {
                Reply = replyText,
                Sources = sources,
                RecommendedProducts = matchedProducts,
                UsedInternalKnowledge = matchedDocs.Any(),
                UsedGoogleSearch = usedGoogleSearch,
                SuggestedFollowUps = followUps
            };
        }

        public async IAsyncEnumerable<DTO_StreamChunk> ProcessMessageStreamAsync(
            DTO_ChatBotRequest request,
            Guid? userId = null,
            string? ipAddress = null,
            [System.Runtime.CompilerServices.EnumeratorCancellation] System.Threading.CancellationToken cancellationToken = default)
        {
            var hasImage = !string.IsNullOrWhiteSpace(request.ImageBase64);
            if (string.IsNullOrWhiteSpace(request.Message) && !hasImage)
            {
                yield return new DTO_StreamChunk
                {
                    Type = "chunk",
                    Text = "Xin chào! Bạn có câu hỏi nào về cây trồng, đất, phân bón hay muốn gửi ảnh lá cây để mình chẩn đoán bệnh không?"
                };
                yield return new DTO_StreamChunk { Type = "done" };
                yield break;
            }

            if (string.IsNullOrWhiteSpace(request.Message) && hasImage)
            {
                request.Message = "Hãy quan sát kỹ hình ảnh cây/lá này, chẩn đoán bệnh hoặc dấu hiệu thiếu dinh dưỡng và gợi ý cách xử lý kèm sản phẩm phù hợp.";
            }

            // 1. Đảm bảo có dữ liệu tri thức nội bộ mẫu nếu bảng trống
            await SeedDefaultKnowledgeIfEmptyAsync();

            // 2. Lấy API Key từ SystemSettings -> appsettings.json -> Environment Variable
            var apiKey = await ResolveGeminiApiKeyAsync();
            var model = _configuration["Gemini:Model"] ?? "gemini-3.5-flash-lite";
            var baseUrl = _configuration["Gemini:BaseUrl"] ?? "https://generativelanguage.googleapis.com/v1beta";

            // 3. RAG: Tìm kiếm bài viết Cẩm nang nội bộ (KnowledgeBases) và sản phẩm của cửa hàng (Ưu tiên số 1)
            var matchedDocs = await SearchRelevantKnowledgeBasesAsync(request.Message);
            var matchedProducts = await SearchRelevantProductsAsync(
                hasImage ? $"{request.Message} dầu neem trichoderma nấm bệnh phân bón sâu rệp vàng lá" : request.Message);

            var sources = BuildInternalSources(matchedDocs);

            // Chỉ gửi sources và sản phẩm ở cuối cùng (Type = done) sau khi nội dung đã nhả xong

            // Nếu chưa có API key, stream câu trả lời fallback theo phong cách máy đánh chữ
            if (string.IsNullOrWhiteSpace(apiKey) || apiKey == "YOUR_GEMINI_API_KEY")
            {
                var fallbackReply = BuildFallbackKnowledgeReply(request.Message, matchedDocs, matchedProducts);
                var words = fallbackReply.Split(' ');
                for (int i = 0; i < words.Length; i++)
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    var word = words[i] + (i < words.Length - 1 ? " " : "");
                    yield return new DTO_StreamChunk
                    {
                        Type = "chunk",
                        Text = word
                    };
                    await Task.Delay(15, cancellationToken);
                }

                yield return new DTO_StreamChunk
                {
                    Type = "done",
                    Sources = sources,
                    RecommendedProducts = matchedProducts,
                    UsedInternalKnowledge = matchedDocs.Any(),
                    UsedGoogleSearch = false,
                    SuggestedFollowUps = new List<string>
                    {
                        "Cách khắc phục cây Monstera bị vàng lá?",
                        "Kỹ thuật gieo hạt giống cà chua bi",
                        "Chính sách bảo hành thiết bị tưới tự động"
                    }
                };
                yield break;
            }

            // 4. Chuẩn bị payload gọi Gemini API: bật Google Search nếu người dùng đang bật chế độ Internet (nhưng luôn ưu tiên dữ liệu nội bộ trong trang trước)
            var endpoint = $"{baseUrl}/models/{model}:streamGenerateContent?key={apiKey}&alt=sse";
            var enableSearch = request.EnableWebSearch ?? true;
            var geminiPayload = BuildGeminiPayload(request, matchedDocs, matchedProducts, enableSearch);

            var fullAccumulatedText = new StringBuilder();
            bool usedGoogleSearch = false;

            HttpResponseMessage? response = null;
            System.IO.Stream? stream = null;
            System.IO.StreamReader? reader = null;
            bool streamSuccess = false;

            try
            {
                var httpRequest = new HttpRequestMessage(HttpMethod.Post, endpoint)
                {
                    Content = new StringContent(
                        JsonSerializer.Serialize(geminiPayload),
                        Encoding.UTF8,
                        "application/json"
                    )
                };

                response = await _httpClient.SendAsync(httpRequest, HttpCompletionOption.ResponseHeadersRead, cancellationToken);

                if (!response.IsSuccessStatusCode && enableSearch)
                {
                    _logger.LogWarning("Gemini SSE streaming with googleSearch failed ({StatusCode}). Retrying without tools...", response.StatusCode);
                    geminiPayload.Remove("tools");
                    var retryRequest = new HttpRequestMessage(HttpMethod.Post, endpoint)
                    {
                        Content = new StringContent(
                            JsonSerializer.Serialize(geminiPayload),
                            Encoding.UTF8,
                            "application/json"
                        )
                    };
                    response = await _httpClient.SendAsync(retryRequest, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
                }

                if (response.IsSuccessStatusCode)
                {
                    stream = await response.Content.ReadAsStreamAsync(cancellationToken);
                    reader = new System.IO.StreamReader(stream, Encoding.UTF8);
                    streamSuccess = true;
                }
                else
                {
                    _logger.LogError("Gemini stream returned error status {StatusCode}", response.StatusCode);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Exception while opening Gemini stream");
            }

            if (streamSuccess && reader != null)
            {
                try
                {
                    while (!reader.EndOfStream)
                    {
                        cancellationToken.ThrowIfCancellationRequested();
                        var line = await reader.ReadLineAsync(cancellationToken);
                        if (string.IsNullOrWhiteSpace(line)) continue;

                        if (line.StartsWith("data: "))
                        {
                            var jsonPart = line.Substring(6).Trim();
                            if (jsonPart == "[DONE]") break;

                            string? token = null;
                            try
                            {
                                using var doc = JsonDocument.Parse(jsonPart);
                                if (doc.RootElement.TryGetProperty("candidates", out var candidates) && candidates.GetArrayLength() > 0)
                                {
                                    var firstCandidate = candidates[0];
                                    if (firstCandidate.TryGetProperty("content", out var contentElem) &&
                                        contentElem.TryGetProperty("parts", out var partsElem))
                                    {
                                        foreach (var part in partsElem.EnumerateArray())
                                        {
                                            if (part.TryGetProperty("text", out var textElem))
                                            {
                                                token = textElem.GetString();
                                            }
                                        }
                                    }

                                    // Lấy Grounding Chunks từ Google Search nếu có
                                    if (firstCandidate.TryGetProperty("groundingMetadata", out var groundingMeta))
                                    {
                                        if (groundingMeta.TryGetProperty("groundingChunks", out var chunksElem))
                                        {
                                            foreach (var chunk in chunksElem.EnumerateArray())
                                            {
                                                if (chunk.TryGetProperty("web", out var webElem))
                                                {
                                                    var webTitle = webElem.TryGetProperty("title", out var tVal) ? tVal.GetString() : "Nguồn trực tuyến";
                                                    var webUri = webElem.TryGetProperty("uri", out var uVal) ? uVal.GetString() : null;

                                                    if (!string.IsNullOrWhiteSpace(webUri) && !sources.Any(s => s.Url == webUri))
                                                    {
                                                        sources.Add(new DTO_ChatSource
                                                        {
                                                            Type = "web",
                                                            Title = string.IsNullOrWhiteSpace(webTitle) ? "Trang web tham khảo" : webTitle,
                                                            Url = webUri
                                                        });
                                                        usedGoogleSearch = true;
                                                    }
                                                }
                                            }
                                        }

                                        if (groundingMeta.TryGetProperty("webSearchQueries", out var queriesElem) && queriesElem.GetArrayLength() > 0)
                                        {
                                            usedGoogleSearch = true;
                                        }
                                    }
                                }
                            }
                            catch
                            {
                                // Bỏ qua chunk JSON không hợp lệ
                            }

                            if (!string.IsNullOrEmpty(token))
                            {
                                fullAccumulatedText.Append(token);
                                yield return new DTO_StreamChunk
                                {
                                    Type = "chunk",
                                    Text = token
                                };
                            }
                        }
                    }
                }
                finally
                {
                    reader.Dispose();
                    stream?.Dispose();
                    response?.Dispose();
                }
            }
            else
            {
                var fallbackText = BuildFallbackKnowledgeReply(request.Message, matchedDocs, matchedProducts);
                var words = fallbackText.Split(' ');
                for (int i = 0; i < words.Length; i++)
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    var word = words[i] + (i < words.Length - 1 ? " " : "");
                    yield return new DTO_StreamChunk
                    {
                        Type = "chunk",
                        Text = word
                    };
                    await Task.Delay(15, cancellationToken);
                }
                fullAccumulatedText.Append(fallbackText);
                response?.Dispose();
            }

            var textForFollowUp = fullAccumulatedText.ToString();
            var followUps = ExtractFollowUpQuestions(ref textForFollowUp);

            await SaveConversationTurnAsync(request.SessionToken, userId, ipAddress, request.Message, textForFollowUp);

            yield return new DTO_StreamChunk
            {
                Type = "done",
                Sources = sources,
                RecommendedProducts = matchedProducts,
                UsedInternalKnowledge = matchedDocs.Any(),
                UsedGoogleSearch = usedGoogleSearch,
                SuggestedFollowUps = followUps
            };
        }

        public async Task<List<DTO_KnowledgeItem>> GetKnowledgeBasesAsync(string? category = null, string? keyword = null)
        {
            await SeedDefaultKnowledgeIfEmptyAsync();

            var query = _context.KnowledgeBases.AsNoTracking().Where(k => k.IsActive);

            if (!string.IsNullOrWhiteSpace(category))
            {
                query = query.Where(k => k.Category != null && k.Category.ToLower() == category.ToLower());
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.ToLower();
                query = query.Where(k => k.Title.ToLower().Contains(kw) || k.Content.ToLower().Contains(kw));
            }

            return await query
                .OrderBy(k => k.Title)
                .Select(k => new DTO_KnowledgeItem
                {
                    Id = k.Id,
                    Title = k.Title,
                    Content = k.Content,
                    Category = k.Category,
                    Source = k.Source,
                    IsActive = k.IsActive
                })
                .ToListAsync();
        }

        public async Task SeedDefaultKnowledgeIfEmptyAsync()
        {
            if (await _context.KnowledgeBases.AnyAsync())
            {
                return;
            }

            var defaultKnowledge = new List<KnowledgeBase>
            {
                new KnowledgeBase
                {
                    Title = "Kỹ thuật ươm và gieo hạt giống F1 đạt tỷ lệ nảy mầm >95%",
                    Category = "Gieo trồng & Chăm sóc",
                    Source = "Tài liệu kỹ thuật Gardeners",
                    IsActive = true,
                    Content = @"1. Ngâm hạt: Ngâm hạt giống trong nước ấm tỷ lệ 2 sôi 3 lạnh (khoảng 40-50°C) từ 4-6 tiếng đối với các loại hạt vỏ dày (cà chua, ớt, dưa leo, mướp), 2 tiếng với hạt rau ăn lá nhỏ.
2. Ủ hạt: Vớt hạt ra, rải đều trên khăn ẩm hoặc giấy ăn ẩm trong hộp nhựa đậy kín, để nơi thoáng mát tránh ánh nắng trực tiếp từ 24-48 giờ đến khi nứt nanh.
3. Giá thể gieo: Dùng đất sạch Tribat pha trộn 20% đá Perlite hoặc mụn dừa đã xử lý chát để tạo độ ẩm tơi xốp, không bị úng.
4. Chăm sóc cây non: Đặt khay ươm nơi có ánh sáng tán xạ, tưới phun sương giữ ẩm mỗi sáng sớm. Khi cây có 3-4 lá thật thì bắt đầu mang ra nắng nhẹ và tiến hành sang chậu lớn."
                },
                new KnowledgeBase
                {
                    Title = "Cách nhận biết và khắc phục cây Monstera (Trầu bà lá xẻ) bị vàng lá, thối rễ",
                    Category = "Sâu bệnh & Cây kiểng",
                    Source = "Sổ tay kiểng lá Gardeners",
                    IsActive = true,
                    Content = @"- Nguyên nhân vàng lá:
1. Thừa nước gây úng rễ (phổ biến nhất): Lá dưới gốc bị vàng úa mềm nhũn, đất sũng nước và có mùi chua.
2. Thiếu sáng: Cây không mở được xẻ lá mới, màu lá nhạt dần.
3. Cháy nắng: Vết vàng nâu giòn ở giữa phiến lá do ánh nắng gắt trực tiếp.
- Cách xử lý:
1. Nhấc bầu rễ ra kiểm tra: Cắt tỉa toàn bộ rễ bị đen, nhũn bằng kéo đã khử trùng cồn 70 độ.
2. Rửa sạch đất cũ, ngâm rễ trong dung dịch Ridomil Gold hoặc thuốc nấm sinh học pha loãng 10 phút.
3. Trồng lại bằng giá thể thoát nước cao: 40% Vỏ thông, 30% Đá Perlite/Pumice, 20% Phân trùn quế, 10% Xơ dừa.
4. Tưới nước theo nguyên tắc 'Khô mới tưới': Cắm ngón tay vào đất 3-5cm thấy khô mới bổ sung nước."
                },
                new KnowledgeBase
                {
                    Title = "Hướng dẫn sử dụng Phân trùn quế nguyên chất và NPK vi sinh hữu cơ",
                    Category = "Phân bón & Dinh dưỡng",
                    Source = "Cẩm nang dinh dưỡng cây trồng",
                    IsActive = true,
                    Content = @"- Phân trùn quế:
+ Thành phần giàu Acid Humic, Fulvic và hệ vi sinh vật bản địa phân giải lân, cố định đạm.
+ Cách bón lót: Trộn từ 15% - 25% vào giá thể đất trước khi trồng cây.
+ Cách bón thúc: Rải một lớp dày 1-2cm lên bề mặt chậu mỗi 2-3 tuần, sau đó cào nhẹ và tưới nước để dinh dưỡng thấm dần xuống rễ.
- NPK vi sinh hữu cơ tan chậm:
+ Rải 5-10g cho chậu đường kính 20-30cm xa gốc cây 5cm, định kỳ 30 ngày/lần.
+ Tránh bón phân hóa học nồng độ cao vào trưa nắng gắt làm xót rễ cây."
                },
                new KnowledgeBase
                {
                    Title = "Phòng ngừa và trị bọ trĩ, rệp sáp, nhện đỏ bằng dầu Neem Oil hữu cơ",
                    Category = "Sâu bệnh & Cây kiểng",
                    Source = "Giải pháp bảo vệ thực vật sinh học",
                    IsActive = true,
                    Content = @"- Dầu Neem (Neem Oil) nguyên chất ép lạnh là giải pháp an toàn sinh học số 1 không độc hại cho người và vật nuôi:
- Công thức pha chế:
+ 5ml Dầu Neem nguyên chất
+ 5ml Nước rửa chén hữu cơ hoặc bồ hòn (chất nhũ hóa bắt buộc)
+ 1 Lít nước sạch
+ Lắc đều hỗn hợp đến khi dung dịch chuyển sang màu trắng sữa đồng nhất.
- Hướng dẫn phun:
+ Phun phòng ngừa: 10-14 ngày/lần vào chiều mát sau 17h hoặc sáng sớm.
+ Phun trị bệnh: Phun 2-3 ngày/lần liên tục trong 3 đợt, phun kỹ mặt dưới của lá và kẽ đọt non nơi bọ trĩ và rệp ẩn nấp."
                },
                new KnowledgeBase
                {
                    Title = "Hệ thống tưới nhỏ giọt tự động và cảm biến độ ẩm đất IoT Gardeners",
                    Category = "Thiết bị thông minh",
                    Source = "Hướng dẫn sử dụng thiết bị IoT Gardeners",
                    IsActive = true,
                    Content = @"- Thiết bị tưới nhỏ giọt thông minh kết nối Wi-Fi & Bluetooth:
+ Cho phép cài đặt lịch tưới tự động theo giờ, theo độ ẩm đất đo được từ cảm biến soil sensor.
+ Khi độ ẩm đất dưới ngưỡng cài đặt (ví dụ <40%), hệ thống sẽ tự động kích hoạt van điện từ tưới nước cho cây.
+ Hỗ trợ nguồn pin sạc năng lượng mặt trời hoặc cắm nguồn 5V USB Type-C.
+ Bảo hành chính hãng 12 tháng, đổi mới trong 30 ngày nếu phát sinh lỗi phần cứng do nhà sản xuất."
                },
                new KnowledgeBase
                {
                    Title = "Chính sách đổi trả cây giống và hoàn tiền trong 7 ngày",
                    Category = "Chính sách cửa hàng",
                    Source = "Chính sách bán hàng Gardeners 2026",
                    IsActive = true,
                    Content = @"- Gardeners cam kết chất lượng cây giống và hỗ trợ khách hàng tối đa:
1. Đổi trả miễn phí trong 7 ngày nếu cây bị gãy cành, dập nát, vàng úa do quá trình vận chuyển.
2. Điều kiện: Khách hàng quay video lúc mở hộp (unboxing) và liên hệ qua Hotline 1900 8888 hoặc Chatbot hỗ trợ.
3. Hạt giống nếu tỷ lệ nảy mầm dưới 70% sau khi thực hiện đúng hướng dẫn kỹ thuật sẽ được tặng bù gói mới hoàn toàn miễn phí.
4. Thời gian hoàn tiền: Từ 1-3 ngày làm việc qua chuyển khoản ngân hàng hoặc ví PayOS."
                },
                new KnowledgeBase
                {
                    Title = "Chính sách vận chuyển, Freeship và Phương thức thanh toán",
                    Category = "Chính sách cửa hàng",
                    Source = "Chính sách thanh toán & giao hàng Gardeners",
                    IsActive = true,
                    Content = @"- Giao hàng: Giao hàng toàn quốc trong 1-3 ngày làm việc. Nội thành Hà Nội & TP.HCM hỗ trợ giao hỏa tốc 2 giờ.
- Miễn phí vận chuyển (Freeship): Tự động áp dụng cho đơn hàng đạt ngưỡng cấu hình trong giỏ hàng (thường từ 300.000đ trở lên).
- Phương thức thanh toán:
1. Thanh toán khi nhận hàng (COD - Tiền mặt).
2. Chuyển khoản ngân hàng VietQR qua cổng thanh toán PayOS tự động xác thực trong 5 giây mà không cần chụp biên lai."
                },
                new KnowledgeBase
                {
                    Title = "Kỹ thuật phối trộn giá thể cho Sen đá, Xương rồng và Cây mọng nước",
                    Category = "Gieo trồng & Chăm sóc",
                    Source = "Cẩm nang sen đá Gardeners",
                    IsActive = true,
                    Content = @"- Sen đá và xương rồng cần giá thể cực kỳ thoát nước, độ thoáng khí cao:
+ Tỷ lệ vàng: 40% Đá Pumice (nham thạch trắng), 30% Đá Perlite, 15% Đất Akadama/Peat moss, 15% Phân trùn quế.
+ Chọn chậu: Chậu đất nung có lỗ thoát nước lớn ở đáy là lựa chọn tốt nhất.
+ Ánh sáng: Cần tối thiểu 4-6 tiếng nắng mỗi ngày. Nếu trồng trong nhà, nên sử dụng đèn quang hợp chuyên dụng.
+ Tưới nước: Chỉ tưới khi đất khô hoàn toàn và lá đáy hơi nhăn nhẹ."
                }
            };

            await _context.KnowledgeBases.AddRangeAsync(defaultKnowledge);
            await _context.SaveChangesAsync();
            _logger.LogInformation("Successfully seeded {Count} default KnowledgeBase articles", defaultKnowledge.Count);
        }

        private static List<DTO_ChatSource> BuildInternalSources(List<KnowledgeBase> matchedDocs)
        {
            return matchedDocs.Select(doc => new DTO_ChatSource
            {
                Type = "document",
                Title = doc.Title,
                Snippet = doc.Content.Length > 160 ? doc.Content.Substring(0, 160) + "..." : doc.Content,
                Url = !string.IsNullOrWhiteSpace(doc.Source) && doc.Source.StartsWith("http", StringComparison.OrdinalIgnoreCase)
                    ? doc.Source
                    : $"/guides?id={doc.Id}"
            }).ToList();
        }

        private static Dictionary<string, object> BuildGeminiPayload(
            DTO_ChatBotRequest request,
            List<KnowledgeBase> matchedDocs,
            List<DTO_RecommendedProduct> matchedProducts,
            bool enableSearch)
        {
            var promptBuilder = new StringBuilder();

            if (matchedDocs.Any())
            {
                promptBuilder.AppendLine("=== [BÀI VIẾT CẨM NANG & TÀI LIỆU NỘI BỘ GARDENERS - ƯU TIÊN SỐ 1] ===");
                for (int i = 0; i < matchedDocs.Count; i++)
                {
                    promptBuilder.AppendLine($"[Bài viết #{i + 1}] Tiêu đề: {matchedDocs[i].Title} (Chủ đề: {matchedDocs[i].Category ?? "Cẩm nang"}) | Link nội bộ: /guides?id={matchedDocs[i].Id}");
                    promptBuilder.AppendLine($"Nội dung: {matchedDocs[i].Content}");
                    promptBuilder.AppendLine("--------------------------------------------------");
                }
            }
            else
            {
                promptBuilder.AppendLine("=== [CẨM NANG & TÀI LIỆU TRI THỨC NỘI BỘ GARDENERS] ===");
                promptBuilder.AppendLine(enableSearch
                    ? "Không tìm thấy bài viết trùng khớp trực tiếp trong Cẩm nang nội bộ cho câu hỏi này. Chế độ Internet đang BẬT: hãy ưu tiên dữ liệu sản phẩm trong trang (nếu có) và tra cứu thêm thông tin chính xác từ Google Search."
                    : "Không tìm thấy bài viết trùng khớp trong Cẩm nang và Tài liệu tri thức nội bộ của Gardeners Store cho câu hỏi này. Chế độ Internet đang TẮT.");
                promptBuilder.AppendLine("--------------------------------------------------");
            }

            if (matchedProducts.Any())
            {
                promptBuilder.AppendLine("=== [SẢN PHẨM ĐANG BÁN TẠI GARDENERS STORE - DỮ LIỆU CHÍNH XÁC TỪ CSDL] ===");
                foreach (var prod in matchedProducts)
                {
                    promptBuilder.AppendLine($"- Tên sản phẩm: {prod.Name} | Giá từ: {prod.Price:N0}đ | Loại/Danh mục: {prod.CategoryName}");
                    if (!string.IsNullOrWhiteSpace(prod.VariantsSummary))
                    {
                        promptBuilder.AppendLine($"  + Quy cách đóng gói / Khối lượng & Tồn kho: {prod.VariantsSummary}");
                    }
                    if (!string.IsNullOrWhiteSpace(prod.Description))
                    {
                        promptBuilder.AppendLine($"  + Thông tin & Công dụng: {prod.Description}");
                    }
                    if (!string.IsNullOrWhiteSpace(prod.UsageInstruction))
                    {
                        promptBuilder.AppendLine($"  + Hướng dẫn sử dụng (do Quản trị viên cung cấp): {prod.UsageInstruction}");
                    }
                }
            }

            promptBuilder.AppendLine("\nCâu hỏi của khách hàng:");
            promptBuilder.AppendLine(request.Message);

            var searchModeRule = enableSearch
                ? "3. [CHẾ ĐỘ INTERNET ĐANG BẬT - VẪN ƯU TIÊN TRONG TRANG]: Luôn ưu tiên trả lời dựa trên [BÀI VIẾT CẨM NANG & TÀI LIỆU NỘI BỘ GARDENERS] và [SẢN PHẨM ĐANG BÁN TẠI GARDENERS STORE] trước. Chỉ sử dụng công cụ Google Search để lấy thông tin bên ngoài khi dữ liệu trong trang chưa đủ hoặc chưa có, đồng thời vẫn đối chiếu theo bối cảnh làm vườn tại Việt Nam và ưu tiên dẫn về sản phẩm/bài viết của Gardeners."
                : "3. [CHẾ ĐỘ CHỈ DỮ LIỆU NỘI BỘ - INTERNET ĐANG TẮT]: Bạn CHỈ ĐƯỢC PHÉP trả lời dựa trên dữ liệu có trong [BÀI VIẾT CẨM NANG & TÀI LIỆU NỘI BỘ GARDENERS] và [SẢN PHẨM ĐANG BÁN TẠI GARDENERS STORE] được cung cấp (trừ trường hợp khách gửi ảnh cây để chẩn đoán). Nếu câu hỏi KHÔNG có thông tin trong Cẩm nang, Tài liệu tri thức hoặc Sản phẩm của cửa hàng, BẮT BUỘC trả lời rõ ràng là: \"Hiện tại chưa có dữ liệu về nội dung này trong Cẩm nang và Tài liệu tri thức của Gardeners Store.\" và gợi ý khách hàng có thể bật chế độ Tìm kiếm Internet nếu muốn tra cứu thêm bên ngoài. TUYỆT ĐỐI KHÔNG tự bịa hoặc lấy kiến thức bên ngoài.";

            var systemInstructionText = $@"Bạn là Trợ lý Cây Trồng & Bác Sĩ Thực Vật AI (AI Plant Doctor) của Gardeners Store (Việt Nam).
QUY TẮC CỐT LÕI (BẮT BUỘC TUÂN THỦ THEO THỨ TỰ):
1. [CHẨN ĐOÁN BỆNH CÂY QUA ẢNH (AI PLANT DOCTOR)]: Nếu khách hàng đính kèm hình ảnh lá/thân/rễ cây, hãy quan sát thật kỹ triệu chứng (vàng lá, cháy chóp, đốm nâu, phấn trắng, rệp sáp, bọ trĩ, nhện đỏ, úng rễ, thiếu vi lượng...) và trình bày rõ: (a) Chẩn đoán tình trạng/bệnh nghi ngờ, (b) Nguyên nhân chính, (c) Các bước xử lý & chăm sóc phục hồi, (d) Thuốc sinh học / phân bón / giá thể phù hợp tại Gardeners Store.
2. [ƯU TIÊN DỮ LIỆU & BÀI VIẾT CỦA GARDENERS]: Nếu có nội dung trong mục [BÀI VIẾT CẨM NANG & TÀI LIỆU NỘI BỘ GARDENERS], bạn PHẢI ưu tiên sử dụng dữ liệu này làm nguồn chính để trả lời và nhắc tên bài viết Cẩm nang của Gardeners trước khi tham khảo bất kỳ nguồn nào khác.
{searchModeRule}
4. [ƯU TIÊN SẢN PHẨM BÊN MÌNH KHI GỢI Ý]: Khi câu trả lời có đề cập hoặc gợi ý giải pháp mua sắm (hạt giống, đất trồng, giá thể, phân bón, thuốc sinh học, chậu, dụng cụ tưới...), BẮT BUỘC ưu tiên giới thiệu các sản phẩm trong mục [SẢN PHẨM ĐANG BÁN TẠI GARDENERS STORE] trước (nêu đúng tên sản phẩm và công dụng). KHÔNG tự ý quảng bá tên shop hay website bán hàng đối thủ bên ngoài.
5. [PHONG CÁCH]: Thân thiện, tận tâm, chuyên nghiệp, chia bước rõ ràng (bullet points, in đậm từ khóa quan trọng).
6. [CÂU HỎI GỢI Ý]: Ở cuối câu trả lời, luôn để lại 2-3 câu hỏi gợi ý khách hàng có thể hỏi tiếp, đặt dưới tiêu đề '**Gợi ý câu hỏi:**' với mỗi câu bắt đầu bằng gạch đầu dòng '- '.";

            var contents = new List<object>();

            if (request.History != null && request.History.Any())
            {
                foreach (var msg in request.History.TakeLast(6))
                {
                    if (string.IsNullOrWhiteSpace(msg.Content)) continue;
                    contents.Add(new
                    {
                        role = msg.Role == "model" ? "model" : "user",
                        parts = new[] { new { text = msg.Content } }
                    });
                }
            }

            var userParts = new List<object>();
            if (!string.IsNullOrWhiteSpace(request.ImageBase64))
            {
                var (mime, rawBase64) = ParseImageBase64(request.ImageBase64, request.ImageMimeType);
                if (!string.IsNullOrWhiteSpace(rawBase64))
                {
                    userParts.Add(new
                    {
                        inlineData = new
                        {
                            mimeType = mime,
                            data = rawBase64
                        }
                    });
                }
            }
            userParts.Add(new { text = promptBuilder.ToString() });

            contents.Add(new
            {
                role = "user",
                parts = userParts
            });

            var geminiPayload = new Dictionary<string, object>
            {
                ["contents"] = contents,
                ["systemInstruction"] = new
                {
                    parts = new[] { new { text = systemInstructionText } }
                },
                ["generationConfig"] = new
                {
                    temperature = 0.6,
                    maxOutputTokens = 2048
                }
            };

            if (enableSearch)
            {
                geminiPayload["tools"] = new[]
                {
                    new Dictionary<string, object>
                    {
                        ["googleSearch"] = new Dictionary<string, object>()
                    }
                };
            }

            return geminiPayload;
        }

        private async Task<List<KnowledgeBase>> SearchRelevantKnowledgeBasesAsync(string query)
        {
            var cleanQuery = query.ToLower().Trim();
            var cleanNoAccent = RemoveDiacritics(cleanQuery);
            var isUnaccentedQuery = cleanQuery == cleanNoAccent;
            var keywords = ExtractKeywords(cleanQuery);
            if (!keywords.Any()) return new List<KnowledgeBase>();

            var allActive = await _context.KnowledgeBases
                .AsNoTracking()
                .Where(k => k.IsActive)
                .ToListAsync();

            var scored = allActive.Select(k =>
            {
                int score = 0;
                var titleLower = k.Title.ToLower();
                var titleNoAccent = RemoveDiacritics(titleLower);
                var catLower = (k.Category ?? "").ToLower();
                var contentLower = k.Content.ToLower();
                var contentNoAccent = RemoveDiacritics(contentLower);

                // Trùng nguyên cụm từ hoặc tiêu đề chứa cụm tìm kiếm
                if (titleLower.Contains(cleanQuery) || (isUnaccentedQuery && titleNoAccent.Contains(cleanNoAccent))) score += 80;
                if (cleanQuery.Contains(titleLower) || (isUnaccentedQuery && cleanNoAccent.Contains(titleNoAccent))) score += 80;

                // Khớp từng từ khóa trọng tâm (chỉ dùng không dấu khi người dùng gõ không dấu)
                foreach (var kw in keywords)
                {
                    var kwNoAccent = RemoveDiacritics(kw);
                    var allowNoAccent = isUnaccentedQuery && kwNoAccent.Length >= 4;
                    if (ContainsWord(titleLower, kw) || (allowNoAccent && ContainsWord(titleNoAccent, kwNoAccent))) score += 35;
                    else if (ContainsWord(catLower, kw) || (allowNoAccent && ContainsWord(RemoveDiacritics(catLower), kwNoAccent))) score += 20;
                    else if (ContainsWord(contentLower, kw) || (allowNoAccent && ContainsWord(contentNoAccent, kwNoAccent))) score += 5;
                }

                return new { Item = k, Score = score };
            })
            .Where(x => x.Score >= 35) // Chỉ lấy bài viết Cẩm nang THỰC SỰ khớp nội dung
            .OrderByDescending(x => x.Score)
            .Take(2) // Lấy tối đa 2 bài viết Cẩm nang liên quan nhất
            .Select(x => x.Item)
            .ToList();

            return scored;
        }

        private async Task<List<DTO_RecommendedProduct>> SearchRelevantProductsAsync(string query)
        {
            var cleanQuery = query.ToLower().Trim();
            var cleanNoAccent = RemoveDiacritics(cleanQuery);
            var isUnaccentedQuery = cleanQuery == cleanNoAccent;
            var keywords = ExtractKeywords(cleanQuery);
            if (!keywords.Any()) return new List<DTO_RecommendedProduct>();

            var allProducts = await _context.Products
                .Include(p => p.Category!)
                    .ThenInclude(c => c.ParentCategory)
                .Include(p => p.ProductVariants)
                .Include(p => p.ProductImages)
                .Where(p => p.IsActive)
                .AsNoTracking()
                .ToListAsync();

            var matched = allProducts.Select(p =>
            {
                int score = 0;
                var nameLower = p.Name.ToLower();
                var nameNoAccent = RemoveDiacritics(nameLower);
                var catLower = $"{p.Category?.Name} {p.Category?.ParentCategory?.Name}".ToLower();
                var descLower = (p.Description ?? "").ToLower();
                var usageLower = (p.UsageInstruction ?? "").ToLower();

                if (nameLower.Contains(cleanQuery) || (isUnaccentedQuery && nameNoAccent.Contains(cleanNoAccent))) score += 80;
                if (catLower.Contains(cleanQuery) || (isUnaccentedQuery && RemoveDiacritics(catLower).Contains(cleanNoAccent))) score += 60;

                foreach (var kw in keywords)
                {
                    var kwNoAccent = RemoveDiacritics(kw);
                    var allowNoAccent = isUnaccentedQuery && kwNoAccent.Length >= 4;
                    if (ContainsWord(nameLower, kw) || (allowNoAccent && ContainsWord(nameNoAccent, kwNoAccent))) score += 40;
                    else if (ContainsWord(catLower, kw) || (allowNoAccent && ContainsWord(RemoveDiacritics(catLower), kwNoAccent))) score += 25;
                    else if (ContainsWord(descLower, kw) || ContainsWord(usageLower, kw)
                        || (allowNoAccent && (ContainsWord(RemoveDiacritics(descLower), kwNoAccent) || ContainsWord(RemoveDiacritics(usageLower), kwNoAccent)))) score += 15;
                }

                var minPrice = p.ProductVariants.Any()
                    ? p.ProductVariants.Min(v => v.Price)
                    : 0;

                var variantsSummary = p.ProductVariants.Any()
                    ? string.Join("; ", p.ProductVariants.Select(v =>
                        $"{v.VariantName} ({v.Price:N0}đ, còn {v.StockQuantity} sp)"))
                    : null;

                var mainImg = p.ProductImages
                    .OrderByDescending(i => i.IsMain)
                    .ThenBy(i => i.SortOrder)
                    .FirstOrDefault()?.ImageUrl;

                var img = !string.IsNullOrWhiteSpace(mainImg) ? mainImg : GetProductImageUrl(p.Name);

                return new
                {
                    Product = new DTO_RecommendedProduct
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Price = minPrice,
                        ImageUrl = img,
                        CategoryName = p.Category?.Name ?? "Vật tư nông nghiệp",
                        Description = p.Description,
                        UsageInstruction = p.UsageInstruction,
                        VariantsSummary = variantsSummary
                    },
                    Score = score
                };
            })
            .Where(x => x.Score >= 25)
            .OrderByDescending(x => x.Score)
            .Take(5)
            .Select(x => x.Product)
            .ToList();

            return matched;
        }

        private static (string MimeType, string Base64Data) ParseImageBase64(string input, string? fallbackMime)
        {
            var trimmed = input.Trim();
            if (trimmed.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
            {
                var commaIdx = trimmed.IndexOf(',');
                if (commaIdx > 5)
                {
                    var header = trimmed.Substring(5, commaIdx - 5); // e.g. image/jpeg;base64
                    var semiIdx = header.IndexOf(';');
                    var mime = semiIdx > 0 ? header.Substring(0, semiIdx) : header;
                    var raw = trimmed.Substring(commaIdx + 1);
                    return (string.IsNullOrWhiteSpace(mime) ? "image/jpeg" : mime, raw);
                }
            }
            return (string.IsNullOrWhiteSpace(fallbackMime) ? "image/jpeg" : fallbackMime, trimmed);
        }

        private static string RemoveDiacritics(string text)
        {
            if (string.IsNullOrEmpty(text)) return string.Empty;
            var normalized = text.Normalize(NormalizationForm.FormD);
            var sb = new StringBuilder(normalized.Length);
            foreach (var c in normalized)
            {
                if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                {
                    sb.Append(c == 'đ' ? 'd' : c == 'Đ' ? 'D' : c);
                }
            }
            return sb.ToString().Normalize(NormalizationForm.FormC);
        }

        private async Task<string?> ResolveGeminiApiKeyAsync()
        {
            // 1. Kiểm tra trong SystemSettings (database)
            var dbSetting = await _context.SystemSettings
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Key == "GEMINI_API_KEY");

            if (dbSetting != null && !string.IsNullOrWhiteSpace(dbSetting.Value))
            {
                return dbSetting.Value.Trim();
            }

            // 2. Kiểm tra appsettings.json
            var configKey = _configuration["Gemini:ApiKey"];
            if (!string.IsNullOrWhiteSpace(configKey))
            {
                return configKey.Trim();
            }

            // 3. Kiểm tra biến môi trường
            var envKey = Environment.GetEnvironmentVariable("GEMINI_API_KEY") ?? Environment.GetEnvironmentVariable("GOOGLE_API_KEY");
            if (!string.IsNullOrWhiteSpace(envKey))
            {
                return envKey.Trim();
            }

            return null;
        }

        private string BuildFallbackKnowledgeReply(string question, List<KnowledgeBase> docs, List<DTO_RecommendedProduct> products, int? geminiStatusCode = null)
        {
            var sb = new StringBuilder();

            if (docs.Any())
            {
                var doc = docs.First();
                sb.AppendLine($"Mình gửi bạn phần hướng dẫn về **{doc.Title}** từ cẩm nang của Gardeners nhé 🌱\n");
                sb.AppendLine(doc.Content);

                if (products.Any())
                {
                    sb.AppendLine("\n**Gợi ý sản phẩm phù hợp tại cửa hàng:**");
                    foreach (var p in products)
                    {
                        sb.AppendLine($"- **{p.Name}** ({p.Price:N0}đ) — {p.Description}");
                    }
                }
            }
            else
            {
                if (geminiStatusCode == 429)
                {
                    sb.AppendLine("Hiện tại câu hỏi này chưa có dữ liệu trong cẩm nang và tài liệu tri thức của Gardeners, đồng thời **Gemini API Key đang hết hạn mức sử dụng (lỗi 429 - RESOURCE_EXHAUSTED)** nên chưa thể tra cứu dữ liệu bên ngoài.");
                    sb.AppendLine("\nQuản trị viên có thể đổi hoặc nâng cấp Gemini API Key trong **Cài đặt hệ thống (Admin)** để bật lại tìm kiếm Internet.");
                }
                else
                {
                    sb.AppendLine("Hiện tại câu hỏi này chưa có dữ liệu trong cẩm nang và tài liệu tri thức của Gardeners, hoặc kết nối AI tra cứu trực tuyến đang tạm gián đoạn.");
                }
                sb.AppendLine("\nBạn có thể hỏi mình về các chủ đề có sẵn như:");
                sb.AppendLine("- Kỹ thuật gieo ươm hạt giống, phòng trừ sâu bệnh tự nhiên");
                sb.AppendLine("- Cách chọn và phối trộn đất sạch, phân bón hữu cơ");
                sb.AppendLine("- Tư vấn chọn chậu, dụng cụ làm vườn và chính sách giao hàng");
            }

            return sb.ToString();
        }

        private List<string> ExtractFollowUpQuestions(ref string text)
        {
            var followUps = new List<string>();
            if (string.IsNullOrWhiteSpace(text)) return followUps;

            var markerIndex = text.IndexOf("**Gợi ý câu hỏi:**", StringComparison.OrdinalIgnoreCase);
            if (markerIndex < 0)
            {
                markerIndex = text.IndexOf("Gợi ý câu hỏi:", StringComparison.OrdinalIgnoreCase);
            }

            if (markerIndex >= 0)
            {
                var questionSection = text.Substring(markerIndex);
                text = text.Substring(0, markerIndex).TrimEnd();

                var lines = questionSection.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
                foreach (var line in lines)
                {
                    var trimmed = line.Trim();
                    if (trimmed.StartsWith("-") || trimmed.StartsWith("*") || Regex.IsMatch(trimmed, @"^\d+\."))
                    {
                        var cleaned = Regex.Replace(trimmed, @"^[-*]|\d+\.", "").Trim();
                        if (!string.IsNullOrWhiteSpace(cleaned) && cleaned.Length > 5 && cleaned.Length < 120)
                        {
                            followUps.Add(cleaned);
                        }
                    }
                }
            }

            if (!followUps.Any())
            {
                followUps.Add("Cần chuẩn bị những gì trước khi trồng?");
                followUps.Add("Tưới nước thế nào là đúng cách?");
                followUps.Add("Cách nhận biết cây bị thừa hay thiếu phân?");
            }

            return followUps;
        }

        private static bool ContainsWord(string text, string word)
        {
            if (string.IsNullOrEmpty(text) || string.IsNullOrEmpty(word)) return false;
            return Regex.IsMatch(text, $@"(?<![\p{{L}}\p{{N}}]){Regex.Escape(word)}(?![\p{{L}}\p{{N}}])");
        }

        private List<string> ExtractKeywords(string text)
        {
            var stopWords = new HashSet<string>
            {
                "là", "của", "và", "có", "cho", "ở", "trong", "với", "được", "các", "những", "một", "này",
                "gì", "như", "thế", "nào", "sao", "tôi", "bạn", "ạ", "ơi", "làm", "phải", "để", "không",
                "cây", "lá", "trồng", "nước", "hạt", "giá", "cách", "hướng", "dẫn",
                "shop", "ad", "mình", "giùm", "giúp", "mua", "bán", "thì", "về", "ra", "vào", "đến",
                "xin", "hỏi", "biết", "ai", "đang", "đã", "sẽ", "rồi", "lại", "bị", "do", "vì",
                "hôm", "nay", "mai", "ngày", "giờ", "khi", "đâu", "bao", "nhiêu"
            };

            var words = Regex.Split(text, @"[\s,\.\?!;:""'()\[\]{}]+");
            return words
                .Where(w => w.Length > 1 && !stopWords.Contains(w))
                .Distinct()
                .ToList();
        }

        public async Task<object> GetAdminChatSessionsAsync(string? keyword = null, int page = 1, int pageSize = 20)
        {
            page = Math.Max(1, page);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var query = _context.ChatSessions
                .AsNoTracking()
                .Include(s => s.User)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(s =>
                    (s.Title != null && s.Title.ToLower().Contains(kw)) ||
                    s.SessionToken.ToLower().Contains(kw) ||
                    (s.User != null && ((s.User.FullName != null && s.User.FullName.ToLower().Contains(kw)) || s.User.Email.ToLower().Contains(kw))));
            }

            var total = await query.CountAsync();
            var sessions = await query
                .OrderByDescending(s => s.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var sessionIds = sessions.Select(s => s.Id).ToList();
            var messagesBySession = await _context.ChatMessages
                .AsNoTracking()
                .Where(m => sessionIds.Contains(m.ChatSessionId))
                .OrderBy(m => m.Id)
                .ToListAsync();

            var grouped = messagesBySession
                .GroupBy(m => m.ChatSessionId)
                .ToDictionary(g => g.Key, g => g.ToList());

            var items = sessions.Select(s =>
            {
                grouped.TryGetValue(s.Id, out var msgs);
                msgs ??= new List<ChatMessage>();
                var lastMsg = msgs.LastOrDefault();
                var createdAt = ExtractTimeFromV7(s.Id);
                var lastActivityAt = lastMsg != null ? ExtractTimeFromV7(lastMsg.Id) : createdAt;

                return new DTO_AdminChatSessionItem
                {
                    Id = s.Id,
                    SessionToken = s.SessionToken,
                    Title = string.IsNullOrWhiteSpace(s.Title) ? "Cuộc hội thoại mới" : s.Title,
                    UserId = s.UserId,
                    UserName = s.User != null ? (string.IsNullOrWhiteSpace(s.User.FullName) ? s.User.Email : s.User.FullName) : "Khách vãng lai",
                    UserEmail = s.User?.Email,
                    IpAddress = s.IpAddress,
                    MessageCount = msgs.Count,
                    LastMessage = lastMsg?.Contents ?? string.Empty,
                    CreatedAt = createdAt,
                    LastActivityAt = lastActivityAt
                };
            })
            .OrderByDescending(x => x.LastActivityAt)
            .ToList();

            return new { total, page, pageSize, items };
        }

        public async Task<DTO_AdminChatSessionDetail?> GetAdminChatSessionDetailAsync(Guid sessionId)
        {
            var session = await _context.ChatSessions
                .AsNoTracking()
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.Id == sessionId);

            if (session == null) return null;

            var messages = await _context.ChatMessages
                .AsNoTracking()
                .Where(m => m.ChatSessionId == sessionId)
                .OrderBy(m => m.Id)
                .ToListAsync();

            return new DTO_AdminChatSessionDetail
            {
                Id = session.Id,
                SessionToken = session.SessionToken,
                Title = string.IsNullOrWhiteSpace(session.Title) ? "Cuộc hội thoại mới" : session.Title,
                UserName = session.User != null ? (string.IsNullOrWhiteSpace(session.User.FullName) ? session.User.Email : session.User.FullName) : "Khách vãng lai",
                UserEmail = session.User?.Email,
                IpAddress = session.IpAddress,
                CreatedAt = ExtractTimeFromV7(session.Id),
                Messages = messages.Select(m => new DTO_AdminChatMessageItem
                {
                    Id = m.Id,
                    Role = m.Role,
                    Contents = m.Contents,
                    CreatedAt = ExtractTimeFromV7(m.Id)
                }).ToList()
            };
        }

        public async Task<bool> DeleteAdminChatSessionAsync(Guid sessionId)
        {
            var session = await _context.ChatSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
            if (session == null) return false;

            var msgs = await _context.ChatMessages.Where(m => m.ChatSessionId == sessionId).ToListAsync();
            if (msgs.Count > 0) _context.ChatMessages.RemoveRange(msgs);
            _context.ChatSessions.Remove(session);
            await _context.SaveChangesAsync();
            return true;
        }

        private async Task SaveConversationTurnAsync(string? sessionToken, Guid? userId, string? ipAddress, string userMessage, string modelReply)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(userMessage) || string.IsNullOrWhiteSpace(modelReply)) return;

                var token = string.IsNullOrWhiteSpace(sessionToken)
                    ? $"sess-{Guid.NewGuid():N}"
                    : sessionToken.Trim();

                var session = await _context.ChatSessions
                    .Include(s => s.User)
                    .FirstOrDefaultAsync(s => s.SessionToken == token);

                if (session == null)
                {
                    var trimmedTitle = userMessage.Trim();
                    session = new ChatSession
                    {
                        SessionToken = token,
                        UserId = userId,
                        IpAddress = ipAddress,
                        Title = trimmedTitle.Length > 80 ? trimmedTitle.Substring(0, 80) + "..." : trimmedTitle
                    };
                    _context.ChatSessions.Add(session);
                }
                else
                {
                    if (session.UserId == null && userId != null) session.UserId = userId;
                    if (!string.IsNullOrWhiteSpace(ipAddress)) session.IpAddress = ipAddress;
                    if (string.IsNullOrWhiteSpace(session.Title))
                    {
                        var trimmedTitle = userMessage.Trim();
                        session.Title = trimmedTitle.Length > 80 ? trimmedTitle.Substring(0, 80) + "..." : trimmedTitle;
                    }
                }

                var userMsgEntity = new ChatMessage
                {
                    ChatSessionId = session.Id,
                    Role = "user",
                    Contents = userMessage.Trim()
                };
                var modelMsgEntity = new ChatMessage
                {
                    ChatSessionId = session.Id,
                    Role = "model",
                    Contents = modelReply.Trim()
                };

                _context.ChatMessages.Add(userMsgEntity);
                _context.ChatMessages.Add(modelMsgEntity);

                await _context.SaveChangesAsync();

                if (_realtimeNotifier != null)
                {
                    var userObj = session.User;
                    if (userObj == null && session.UserId != null)
                    {
                        userObj = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == session.UserId);
                    }

                    var totalMsgs = await _context.ChatMessages.AsNoTracking().CountAsync(m => m.ChatSessionId == session.Id);
                    var modelTime = ExtractTimeFromV7(modelMsgEntity.Id);

                    await _realtimeNotifier.NotifyConversationUpdatedAsync(new DTO_ChatRealtimeUpdate
                    {
                        Session = new DTO_AdminChatSessionItem
                        {
                            Id = session.Id,
                            SessionToken = session.SessionToken,
                            Title = string.IsNullOrWhiteSpace(session.Title) ? "Cuộc hội thoại mới" : session.Title,
                            UserId = session.UserId,
                            UserName = userObj != null ? (string.IsNullOrWhiteSpace(userObj.FullName) ? userObj.Email : userObj.FullName) : "Khách vãng lai",
                            UserEmail = userObj?.Email,
                            IpAddress = session.IpAddress,
                            MessageCount = totalMsgs,
                            LastMessage = modelMsgEntity.Contents,
                            CreatedAt = ExtractTimeFromV7(session.Id),
                            LastActivityAt = modelTime
                        },
                        NewMessages = new List<DTO_AdminChatMessageItem>
                        {
                            new()
                            {
                                Id = userMsgEntity.Id,
                                Role = userMsgEntity.Role,
                                Contents = userMsgEntity.Contents,
                                CreatedAt = ExtractTimeFromV7(userMsgEntity.Id)
                            },
                            new()
                            {
                                Id = modelMsgEntity.Id,
                                Role = modelMsgEntity.Role,
                                Contents = modelMsgEntity.Contents,
                                CreatedAt = modelTime
                            }
                        }
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Không thể lưu lịch sử hội thoại chatbot vào database.");
            }
        }

        private static DateTime ExtractTimeFromV7(Guid id)
        {
            try
            {
                var b = id.ToByteArray(bigEndian: true);
                long ms = ((long)b[0] << 40) | ((long)b[1] << 32) | ((long)b[2] << 24) | ((long)b[3] << 16) | ((long)b[4] << 8) | b[5];
                if (ms > 0) return DateTimeOffset.FromUnixTimeMilliseconds(ms).UtcDateTime;
            }
            catch
            {
                // fallback
            }
            return DateTime.UtcNow;
        }

        private static string GetProductImageUrl(string productName)
        {
            var lower = productName.ToLower();
            if (lower.Contains("cà chua")) return "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80";
            if (lower.Contains("xà lách")) return "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=800&q=80";
            if (lower.Contains("dâu tây")) return "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80";
            if (lower.Contains("ớt")) return "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=800&q=80";
            if (lower.Contains("đất") || lower.Contains("giá thể")) return "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=800&q=80";
            if (lower.Contains("phân") || lower.Contains("trùn quế")) return "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80";
            if (lower.Contains("tưới") || lower.Contains("cảm biến")) return "https://images.unsplash.com/photo-1558904541-efa8c4a08931?auto=format&fit=crop&w=800&q=80";
            return "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80";
        }
    }
}
