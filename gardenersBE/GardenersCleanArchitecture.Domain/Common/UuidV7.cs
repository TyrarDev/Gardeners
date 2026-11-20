using System;
using System.Security.Cryptography;
using System.Text;

namespace GardenersCleanArchitecture.Domain.Common
{
    public static class UuidV7
    {
        // Thời điểm gốc cố định cho dữ liệu Seed (1/1/2025 UTC) -> Đảm bảo timestamp chuẩn RFC 9562
        private static readonly long SeedEpochMs = new DateTimeOffset(2025, 1, 1, 0, 0, 0, TimeSpan.Zero).ToUnixTimeMilliseconds();

        /// <summary>
        /// Tạo UUID v7 mới tại runtime (sử dụng API chuẩn của .NET 9).
        /// Có 48-bit timestamp ở đầu giúp index B-Tree của PostgreSQL sắp xếp tuần tự cực nhanh.
        /// </summary>
        public static Guid New() => Guid.CreateVersion7();

        /// <summary>
        /// Tạo UUID v7 có tính tất định (Deterministic) dành riêng cho Seeding trong EF Core HasData.
        /// Sinh ra UUID v7 chuẩn 100% (timestamp 2025, Version 7, Variant RFC 9562), 
        /// nhưng giữ nguyên giá trị cố định qua các lần build để không kích hoạt lỗi PendingModelChangesWarning.
        /// </summary>
        public static Guid CreateDeterministic(string key, int offsetMs = 0)
        {
            byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes(key));
            long unixMs = SeedEpochMs + offsetMs;

            byte[] bytes = new byte[16];
            // 48-bit timestamp (Big-endian)
            bytes[0] = (byte)(unixMs >> 40);
            bytes[1] = (byte)(unixMs >> 32);
            bytes[2] = (byte)(unixMs >> 24);
            bytes[3] = (byte)(unixMs >> 16);
            bytes[4] = (byte)(unixMs >> 8);
            bytes[5] = (byte)unixMs;

            // 4-bit version 7 (0x70) + 12-bit hash
            bytes[6] = (byte)(0x70 | (hash[6] & 0x0F));
            bytes[7] = hash[7];

            // 2-bit variant (0x80 = RFC 9562) + 6-bit hash
            bytes[8] = (byte)(0x80 | (hash[8] & 0x3F));

            // 62-bit remaining từ hash
            Array.Copy(hash, 9, bytes, 9, 7);

            // Chuyển chuỗi GUID chuẩn đảm bảo độc lập với endianness
            string guidStr = $"{bytes[0]:x2}{bytes[1]:x2}{bytes[2]:x2}{bytes[3]:x2}-{bytes[4]:x2}{bytes[5]:x2}-{bytes[6]:x2}{bytes[7]:x2}-{bytes[8]:x2}{bytes[9]:x2}-{bytes[10]:x2}{bytes[11]:x2}{bytes[12]:x2}{bytes[13]:x2}{bytes[14]:x2}{bytes[15]:x2}";
            return Guid.Parse(guidStr);
        }
    }
}

