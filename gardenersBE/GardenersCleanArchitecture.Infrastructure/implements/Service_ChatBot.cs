using System;
using System.Collections.Generic;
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

        public Service_ChatBot(
            AppDbContext context,
            IConfiguration configuration,
            HttpClient httpClient,
            ILogger<Service_ChatBot> logger)
        {
            _context = context;
            _configuration = configuration;
            _httpClient = httpClient;
            _logger = logger;
        }

        public async Task<DTO_ChatBotResponse> ProcessMessageAsync(DTO_ChatBotRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Message))
            {
                return new DTO_ChatBotResponse
                {
                    Reply = "Xin chào! Bạn có câu hỏi nào về cây trồng, đất, phân bón hay kỹ thuật làm vườn không?"
                };
            }

            // 1. Đảm bảo có dữ liệu tri thức nội bộ mẫu nếu bảng trống
            await SeedDefaultKnowledgeIfEmptyAsync();

            // 2. Lấy API Key từ SystemSettings -> appsettings.json -> Environment Variable
            var apiKey = await ResolveGeminiApiKeyAsync();
            var model = _configuration["Gemini:Model"] ?? "gemini-2.0-flash";
            var baseUrl = _configuration["Gemini:BaseUrl"] ?? "https://generativelanguage.googleapis.com/v1beta";

            // 3. RAG: Tìm kiếm tài liệu nội bộ liên quan trong KnowledgeBases (Ưu tiên số 1)
            var matchedDocs = await SearchRelevantKnowledgeBasesAsync(request.Message);
            var matchedProducts = await SearchRelevantProductsAsync(request.Message);

            var sources = new List<DTO_ChatSource>();

            // Ghi nhận nguồn tài liệu nội bộ
            foreach (var doc in matchedDocs)
            {
                sources.Add(new DTO_ChatSource
                {
                    Type = "document",
                    Title = doc.Title,
                    Snippet = doc.Content.Length > 160 ? doc.Content.Substring(0, 160) + "..." : doc.Content,
                    Url = doc.Source
                });
            }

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

            // 4. Xây dựng prompt ưu tiên tài liệu nội bộ & hỗ trợ tìm kiếm internet
            var promptBuilder = new StringBuilder();

            if (matchedDocs.Any())
            {
                promptBuilder.AppendLine("=== [TÀI LIỆU NỘI BỘ GARDENERS - ƯU TIÊN SỐ 1 ĐỂ TRẢ LỜI] ===");
                for (int i = 0; i < matchedDocs.Count; i++)
                {
                    promptBuilder.AppendLine($"[Tài liệu #{i + 1}] Tiêu đề: {matchedDocs[i].Title} (Chủ đề: {matchedDocs[i].Category ?? "Chung"})");
                    promptBuilder.AppendLine($"Nội dung: {matchedDocs[i].Content}");
                    promptBuilder.AppendLine("--------------------------------------------------");
                }
            }

            if (matchedProducts.Any())
            {
                promptBuilder.AppendLine("=== [DANH MỤC SẢN PHẨM PHÙ HỢP CỦA CỬA HÀNG GARDENERS] ===");
                foreach (var prod in matchedProducts)
                {
                    promptBuilder.AppendLine($"- {prod.Name} (Giá: {prod.Price:N0}đ) - Danh mục: {prod.CategoryName}. {prod.Description}");
                }
            }

            promptBuilder.AppendLine("\nCâu hỏi của khách hàng:");
            promptBuilder.AppendLine(request.Message);

            // 5. Chuẩn bị payload gọi Gemini API
            var systemInstructionText = @"Bạn là Trợ lý Cây Trồng & Nông Nghiệp Thông Minh của Gardeners Store (Việt Nam).
QUY TẮC CỐT LÕI (BẮT BUỘC TUÂN THỦ THEO THỨ TỰ):
1. [ƯU TIÊN TUYỆT ĐỐI TÀI LIỆU NỘI BỘ]: Nếu câu hỏi có liên quan đến nội dung trong mục [TÀI LIỆU NỘI BỘ GARDENERS], bạn PHẢI ưu tiên sử dụng thông tin này để trả lời chính xác, đáng tin cậy.
2. [TÌM KIẾM INTERNET KHI CẦN]: Nếu tài liệu nội bộ không chứa thông tin hoặc câu hỏi là thông tin thời tiết, thời sự, giống cây lạ hay nghiên cứu khoa học mở rộng, bạn HÃY SỬ DỤNG CÔNG CỤ TÌM KIẾM GOOGLE SEARCH để tìm thông tin chính xác nhất trên internet và trả lời.
3. [GỢI Ý SẢN PHẨM]: Nếu người dùng hỏi về giải pháp, phòng bệnh, phân bón, đất hay thiết bị, hãy khéo léo giới thiệu các sản phẩm có trong danh mục của Gardeners nếu phù hợp.
4. [PHONG CÁCH]: Thân thiện, tận tâm, chuyên nghiệp, ngôn ngữ tự nhiên, chia các bước rõ ràng (sử dụng bullet points, in đậm từ khóa quan trọng).
5. [CÂU HỎI GỢI Ý]: Ở cuối câu trả lời, luôn để lại 2-3 câu hỏi gợi ý khách hàng có thể hỏi tiếp, đặt dưới tiêu đề '**Gợi ý câu hỏi:**' với mỗi câu bắt đầu bằng gạch đầu dòng '- '.";

            var endpoint = $"{baseUrl}/models/{model}:generateContent?key={apiKey}";

            var enableSearch = request.EnableWebSearch ?? true;

            // Xây dựng request body
            var contents = new List<object>();

            // Thêm lịch sử hội thoại nếu có (tối đa 6 tin nhắn gần nhất để tối ưu token)
            if (request.History != null && request.History.Any())
            {
                var recentHistory = request.History.TakeLast(6);
                foreach (var msg in recentHistory)
                {
                    contents.Add(new
                    {
                        role = msg.Role == "model" ? "model" : "user",
                        parts = new[] { new { text = msg.Content } }
                    });
                }
            }

            // Tin nhắn hiện tại kèm ngữ cảnh RAG
            contents.Add(new
            {
                role = "user",
                parts = new[] { new { text = promptBuilder.ToString() } }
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
                    replyText = BuildFallbackKnowledgeReply(request.Message, matchedDocs, matchedProducts);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Exception while calling Gemini API");
                replyText = BuildFallbackKnowledgeReply(request.Message, matchedDocs, matchedProducts);
            }

            // Tách các câu hỏi gợi ý từ reply
            var followUps = ExtractFollowUpQuestions(ref replyText);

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
            [System.Runtime.CompilerServices.EnumeratorCancellation] System.Threading.CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(request.Message))
            {
                yield return new DTO_StreamChunk
                {
                    Type = "chunk",
                    Text = "Xin chào! Bạn có câu hỏi nào về cây trồng, đất, phân bón hay kỹ thuật làm vườn không?"
                };
                yield return new DTO_StreamChunk { Type = "done" };
                yield break;
            }

            // 1. Đảm bảo có dữ liệu tri thức nội bộ mẫu nếu bảng trống
            await SeedDefaultKnowledgeIfEmptyAsync();

            // 2. Lấy API Key từ SystemSettings -> appsettings.json -> Environment Variable
            var apiKey = await ResolveGeminiApiKeyAsync();
            var model = _configuration["Gemini:Model"] ?? "gemini-2.0-flash";
            var baseUrl = _configuration["Gemini:BaseUrl"] ?? "https://generativelanguage.googleapis.com/v1beta";

            // 3. RAG: Tìm kiếm tài liệu nội bộ liên quan trong KnowledgeBases (Ưu tiên số 1)
            var matchedDocs = await SearchRelevantKnowledgeBasesAsync(request.Message);
            var matchedProducts = await SearchRelevantProductsAsync(request.Message);

            var sources = new List<DTO_ChatSource>();
            foreach (var doc in matchedDocs)
            {
                sources.Add(new DTO_ChatSource
                {
                    Type = "document",
                    Title = doc.Title,
                    Snippet = doc.Content.Length > 160 ? doc.Content.Substring(0, 160) + "..." : doc.Content,
                    Url = doc.Source
                });
            }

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

            // 4. Xây dựng prompt ưu tiên tài liệu nội bộ & hỗ trợ tìm kiếm internet
            var promptBuilder = new StringBuilder();
            if (matchedDocs.Any())
            {
                promptBuilder.AppendLine("=== [TÀI LIỆU NỘI BỘ GARDENERS - ƯU TIÊN SỐ 1 ĐỂ TRẢ LỜI] ===");
                for (int i = 0; i < matchedDocs.Count; i++)
                {
                    promptBuilder.AppendLine($"[Tài liệu #{i + 1}] Tiêu đề: {matchedDocs[i].Title} (Chủ đề: {matchedDocs[i].Category ?? "Chung"})");
                    promptBuilder.AppendLine($"Nội dung: {matchedDocs[i].Content}");
                    promptBuilder.AppendLine("--------------------------------------------------");
                }
            }

            if (matchedProducts.Any())
            {
                promptBuilder.AppendLine("=== [DANH MỤC SẢN PHẨM PHÙ HỢP CỦA CỬA HÀNG GARDENERS] ===");
                foreach (var prod in matchedProducts)
                {
                    promptBuilder.AppendLine($"- {prod.Name} (Giá: {prod.Price:N0}đ) - Danh mục: {prod.CategoryName}. {prod.Description}");
                }
            }

            promptBuilder.AppendLine("\nCâu hỏi của khách hàng:");
            promptBuilder.AppendLine(request.Message);

            var systemInstructionText = @"Bạn là Trợ lý Cây Trồng & Nông Nghiệp Thông Minh của Gardeners Store (Việt Nam).
QUY TẮC CỐT LÕI (BẮT BUỘC TUÂN THỦ THEO THỨ TỰ):
1. [ƯU TIÊN TUYỆT ĐỐI TÀI LIỆU NỘI BỘ]: Nếu câu hỏi có liên quan đến nội dung trong mục [TÀI LIỆU NỘI BỘ GARDENERS], bạn PHẢI ưu tiên sử dụng thông tin này để trả lời chính xác, đáng tin cậy.
2. [TÌM KIẾM INTERNET KHI CẦN]: Nếu tài liệu nội bộ không chứa thông tin hoặc câu hỏi là thông tin thời tiết, thời sự, giống cây lạ hay nghiên cứu khoa học mở rộng, bạn HÃY SỬ DỤNG CÔNG CỤ TÌM KIẾM GOOGLE SEARCH để tìm thông tin chính xác nhất trên internet và trả lời.
3. [GỢI Ý SẢN PHẨM]: Nếu người dùng hỏi về giải pháp, phòng bệnh, phân bón, đất hay thiết bị, hãy khéo léo giới thiệu các sản phẩm có trong danh mục của Gardeners nếu phù hợp.
4. [PHONG CÁCH]: Thân thiện, tận tâm, chuyên nghiệp, ngôn ngữ tự nhiên, chia các bước rõ ràng (sử dụng bullet points, in đậm từ khóa quan trọng).
5. [CÂU HỎI GỢI Ý]: Ở cuối câu trả lời, luôn để lại 2-3 câu hỏi gợi ý khách hàng có thể hỏi tiếp, đặt dưới tiêu đề '**Gợi ý câu hỏi:**' với mỗi câu bắt đầu bằng gạch đầu dòng '- '.";

            var endpoint = $"{baseUrl}/models/{model}:streamGenerateContent?key={apiKey}&alt=sse";
            var enableSearch = request.EnableWebSearch ?? true;

            var contents = new List<object>();
            if (request.History != null && request.History.Any())
            {
                var recentHistory = request.History.TakeLast(6);
                foreach (var msg in recentHistory)
                {
                    contents.Add(new
                    {
                        role = msg.Role == "model" ? "model" : "user",
                        parts = new[] { new { text = msg.Content } }
                    });
                }
            }

            contents.Add(new
            {
                role = "user",
                parts = new[] { new { text = promptBuilder.ToString() } }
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
                yield return new DTO_StreamChunk { Type = "chunk", Text = fallbackText };
                response?.Dispose();
            }

            var textForFollowUp = fullAccumulatedText.ToString();
            var followUps = ExtractFollowUpQuestions(ref textForFollowUp);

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

        private async Task<List<KnowledgeBase>> SearchRelevantKnowledgeBasesAsync(string query)
        {
            var cleanQuery = query.ToLower().Trim();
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
                var catLower = (k.Category ?? "").ToLower();
                var contentLower = k.Content.ToLower();

                // Trùng nguyên cụm từ hoặc tiêu đề chứa cụm tìm kiếm
                if (titleLower.Contains(cleanQuery)) score += 80;
                if (cleanQuery.Contains(titleLower)) score += 80;

                // Khớp từng từ khóa trọng tâm
                foreach (var kw in keywords)
                {
                    if (titleLower.Contains(kw)) score += 35;
                    else if (catLower.Contains(kw)) score += 20;
                    else if (contentLower.Contains(kw)) score += 5;
                }

                return new { Item = k, Score = score };
            })
            .Where(x => x.Score >= 35) // Chỉ lấy tài liệu THỰC SỰ khớp nội dung
            .OrderByDescending(x => x.Score)
            .Take(1) // Chỉ lấy 1 tài liệu chuẩn xác nhất để tránh lộn xộn
            .Select(x => x.Item)
            .ToList();

            return scored;
        }

        private async Task<List<DTO_RecommendedProduct>> SearchRelevantProductsAsync(string query)
        {
            var cleanQuery = query.ToLower();
            var keywords = ExtractKeywords(cleanQuery);
            if (!keywords.Any()) return new List<DTO_RecommendedProduct>();

            var productsQuery = _context.Products
                .Include(p => p.Category)
                .Include(p => p.ProductVariants)
                .Where(p => p.IsActive)
                .AsNoTracking();

            var allProducts = await productsQuery.Take(50).ToListAsync();

            var matched = allProducts.Select(p =>
            {
                int score = 0;
                var nameLower = p.Name.ToLower();

                // Phải khớp trực tiếp với tên sản phẩm hoặc từ khóa cụ thể trong tên
                if (nameLower.Contains(cleanQuery)) score += 60;

                foreach (var kw in keywords)
                {
                    if (nameLower.Contains(kw)) score += 40;
                }

                var minPrice = p.ProductVariants.Any()
                    ? p.ProductVariants.Min(v => v.Price)
                    : 0;

                var img = GetProductImageUrl(p.Name);

                return new
                {
                    Product = new DTO_RecommendedProduct
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Price = minPrice,
                        ImageUrl = img,
                        CategoryName = p.Category?.Name ?? "Vật tư nông nghiệp",
                        Description = p.Description?.Length > 100 ? p.Description.Substring(0, 100) + "..." : p.Description
                    },
                    Score = score
                };
            })
            .Where(x => x.Score >= 40) // Phải có từ khóa khớp trực tiếp trong tên sản phẩm
            .OrderByDescending(x => x.Score)
            .Take(2)
            .Select(x => x.Product)
            .ToList();

            return matched;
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

        private string BuildFallbackKnowledgeReply(string question, List<KnowledgeBase> docs, List<DTO_RecommendedProduct> products)
        {
            var sb = new StringBuilder();

            if (docs.Any())
            {
                var doc = docs.First();
                sb.AppendLine($"Dưới đây là một số hướng dẫn và kinh nghiệm hữu ích từ chuyên gia **Gardeners**:\n");
                sb.AppendLine(doc.Content);

                if (products.Any())
                {
                    sb.AppendLine("\n### 🌿 Sản phẩm phù hợp tại cửa hàng:");
                    foreach (var p in products)
                    {
                        sb.AppendLine($"- **{p.Name}** ({p.Price:N0}đ) - {p.Description}");
                    }
                }
            }
            else
            {
                sb.AppendLine("Chào bạn! Em là trợ lý nông nghiệp của **Gardeners** 🌿.");
                sb.AppendLine("Hiện tại em chuyên hỗ trợ tư vấn các vấn đề về kỹ thuật gieo trồng, chăm sóc cây cảnh, chọn hạt giống, đất sạch, phân bón và sản phẩm làm vườn tại cửa hàng.");
                sb.AppendLine("\nCâu hỏi của bạn hiện chưa có thông tin trong cẩm nang hướng dẫn của Gardeners. Bạn có thể hỏi em về:");
                sb.AppendLine("- Kỹ thuật gieo ươm hạt giống, phòng trừ sâu bệnh tự nhiên");
                sb.AppendLine("- Cách lựa chọn và phối trộn đất sạch Namix, phân trùn quế");
                sb.AppendLine("- Tư vấn chọn chậu thông minh, dụng cụ làm vườn và chính sách giao hàng");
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

        private List<string> ExtractKeywords(string text)
        {
            var stopWords = new HashSet<string>
            {
                "là", "của", "và", "có", "cho", "ở", "trong", "với", "được", "các", "những", "một", "này",
                "gì", "như", "thế", "nào", "sao", "tôi", "bạn", "ạ", "ơi", "làm", "phải", "để", "không",
                "cây", "lá", "trồng", "nước", "hạt", "giá", "cách", "hướng", "dẫn", "như", "thế", "nào",
                "shop", "ad", "mình", "giùm", "giúp", "mua", "bán", "thì", "về", "ra", "vào", "đến",
                "xin", "hỏi", "biết", "ai", "đang", "đã", "sẽ", "rồi", "lại", "được", "bị", "do", "vì"
            };

            var words = Regex.Split(text, @"[\s,\.\?!;:""'()\[\]{}]+");
            return words
                .Where(w => w.Length > 1 && !stopWords.Contains(w))
                .Distinct()
                .ToList();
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
