using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Responses;
using GardenersCleanArchitecture.Infrastructure.implements;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Npgsql;
using System.IO.Compression;
using System.Text;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// 1. Config CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials()
            .SetIsOriginAllowed(_ => true);
    });
});

// 2. Database Config (PostgreSQL via Npgsql)
var connectionString = builder.Configuration.GetConnectionString("PostgresCon");

var dataSourceBuilder = new NpgsqlDataSourceBuilder(connectionString);
dataSourceBuilder.UseVector();
var dataSource = dataSourceBuilder.Build();

builder.Services.AddMemoryCache();
builder.Services.AddSingleton<ICacheService, RedisCacheService>();
builder.Services.AddSingleton<GardenersCleanArchitecture.Api.Infrastructure.SystemSettingsProvider>();
builder.Services.AddSingleton<GardenersCleanArchitecture.Api.Infrastructure.AuditSaveChangesInterceptor>();
builder.Services.AddDbContext<AppDbContext>((sp, options) =>
{
    options.AddInterceptors(sp.GetRequiredService<GardenersCleanArchitecture.Api.Infrastructure.AuditSaveChangesInterceptor>());
    options.UseNpgsql(
        dataSource,
        x =>
        {
            x.UseVector();
            x.MigrationsAssembly("GardenersCleanArchitecture.Persistence");
        }
    );
});

// 3. Swagger Config (OpenAPI + JWT Bearer Authorization)
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Gardeners API",
        Version = "v1",
        Description = "Clean Architecture API for Gardeners"
    });

    // Định nghĩa Bearer Token Authentication
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Nhập Token theo cú pháp: Bearer {Token}",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                },
                Scheme = "oauth2",
                Name = "Bearer",
                In = ParameterLocation.Header
            },
            new List<string>()
        }
    });
});

// 4. JWT Authentication Config (Hỗ trợ đọc từ HttpOnly Cookie "accessToken" và Bearer Header)
var secretKey = builder.Configuration["AppSettings:SecretKey"] ?? "gardeners_super_secret_key_clean_architecture_2026_jwt_token_key";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            ValidateAudience = false,
            ValidateIssuer = false,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
        };
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = async context =>
            {
                // Tự động đọc preToken hoặc accessToken từ Cookie hoặc Header
                string? token = null;
                if (context.Request.Cookies.TryGetValue("preToken", out var cookiePreToken) && !string.IsNullOrEmpty(cookiePreToken))
                {
                    token = cookiePreToken;
                }
                else if (context.Request.Cookies.TryGetValue("accessToken", out var cookieToken) && !string.IsNullOrEmpty(cookieToken))
                {
                    token = cookieToken;
                }
                else if (context.Request.Headers.TryGetValue("X-Pre-Token", out var headerPreToken) && !string.IsNullOrEmpty(headerPreToken))
                {
                    token = headerPreToken.ToString();
                }
                else if (context.Request.Headers.TryGetValue("Authorization", out var authHeader) && !string.IsNullOrEmpty(authHeader))
                {
                    var headerVal = authHeader.ToString();
                    if (headerVal.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
                    {
                        token = headerVal.Substring("Bearer ".Length).Trim();
                    }
                }

                // Hỗ trợ WebSocket / SignalR truyền token qua query string "access_token"
                var path = context.HttpContext.Request.Path;
                if (path.StartsWithSegments("/hubs"))
                {
                    var accessToken = context.Request.Query["access_token"].ToString();
                    if (!string.IsNullOrEmpty(accessToken))
                    {
                        token = accessToken;
                    }
                }

                if (!string.IsNullOrEmpty(token))
                {
                    // Nếu là Pre-Token (bắt đầu bằng pre_ hoặc sess_)
                    if (token.StartsWith("pre_") || token.StartsWith("sess_"))
                    {
                        var deviceSessionService = context.HttpContext.RequestServices.GetRequiredService<IService_DeviceSession>();
                        var session = await deviceSessionService.GetSessionByPreTokenAsync(token);
                        if (session != null)
                        {
                            if (session.Session.IsRevoked)
                            {
                                context.Fail("Phiên làm việc trên thiết bị này đã bị thu hồi.");
                                return;
                            }
                            context.Token = session.RealToken;
                            return;
                        }
                    }
                    else
                    {
                        context.Token = token;
                    }
                }
            }
        };
    });

builder.Services.AddAuthorization();

// 5. Register Responses & Dependencies
builder.Services.AddScoped<ResponseBase>();
builder.Services.AddScoped(typeof(ResponseObject<>));
builder.Services.AddScoped<IService_Category, Service_Category>();
builder.Services.AddScoped<IService_SystemSetting, Service_SystemSetting>();
builder.Services.AddScoped<IService_Role, Service_Role>();
builder.Services.AddScoped<IService_Auth, Service_Auth>();
builder.Services.AddScoped<IService_Order, Service_Order>();
builder.Services.AddScoped<IOrderRealtimeNotifier, GardenersCleanArchitecture.Api.Hubs.OrderRealtimeNotifier>();
builder.Services.AddScoped<IService_Garden, Service_Garden>();
builder.Services.AddScoped<IService_Product, Service_Product>();
builder.Services.AddScoped<IService_ChatBot, Service_ChatBot>();
builder.Services.AddScoped<IChatRealtimeNotifier, GardenersCleanArchitecture.Api.Hubs.ChatRealtimeNotifier>();
builder.Services.AddScoped<IService_Voucher, Service_Voucher>();
builder.Services.AddScoped<IService_Guide, Service_Guide>();
builder.Services.AddScoped<IService_PayOS, Service_PayOS>();
builder.Services.AddSingleton<IService_DeviceSession, Service_DeviceSession>();

builder.Services.AddHttpClient();

builder.Services.AddHttpContextAccessor();
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
    options.MimeTypes = ResponseCompressionDefaults.MimeTypes.Concat(new[]
    {
        "application/json",
        "text/csv",
        "text/tab-separated-values",
        "application/x-ndjson",
        "text/event-stream"
    });
});
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });
builder.Services.Configure<BrotliCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);
builder.Services.Configure<GzipCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);
builder.Services.AddControllers();
builder.Services.AddSignalR();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Gardeners API v1");
    });
}

app.UseCors("AllowAll");
app.UseResponseCompression();

app.UseMiddleware<GardenersCleanArchitecture.Api.Infrastructure.GlobalExceptionMiddleware>();
app.UseMiddleware<GardenersCleanArchitecture.Api.Infrastructure.TokenBucketRateLimitMiddleware>();
app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();
app.UseMiddleware<GardenersCleanArchitecture.Api.Infrastructure.MaintenanceMiddleware>();
app.UseMiddleware<GardenersCleanArchitecture.Api.Infrastructure.PublicApiFormatMiddleware>();

app.MapControllers();
app.MapHub<GardenersCleanArchitecture.Api.Hubs.DeviceHub>("/hubs/devices");
app.MapHub<GardenersCleanArchitecture.Api.Hubs.AdminChatHub>("/hubs/admin-chat");

// =========================================================================
// TỰ ĐỘNG ÁP DỤNG MIGRATION KHI BACKEND CHẠY
// =========================================================================
try
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

    logger.LogInformation("Đang kiểm tra và áp dụng Migration vào PostgreSQL...");
    await db.Database.MigrateAsync();
    await db.Database.ExecuteSqlRawAsync(@"
        CREATE TABLE IF NOT EXISTS ""ProductImages"" (
            ""Id"" uuid NOT NULL PRIMARY KEY,
            ""ProductId"" uuid NOT NULL REFERENCES ""Products""(""Id"") ON DELETE CASCADE,
            ""ImageUrl"" text NOT NULL,
            ""SortOrder"" integer NOT NULL DEFAULT 0,
            ""IsMain"" boolean NOT NULL DEFAULT false,
            ""CreatedAt"" timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS ""IX_ProductImages_ProductId"" ON ""ProductImages"" (""ProductId"");
    ");
    var roleSvc = scope.ServiceProvider.GetRequiredService<IService_Role>();
    await roleSvc.EnsureInitializedAsync();
    logger.LogInformation("Áp dụng Migration thành công!");
}
catch (Exception ex)
{
    var logger = app.Services.GetRequiredService<ILogger<Program>>();
    logger.LogError(ex, "Lỗi khi tự động áp dụng Migration: {Message}", ex.Message);
}

app.Run();
