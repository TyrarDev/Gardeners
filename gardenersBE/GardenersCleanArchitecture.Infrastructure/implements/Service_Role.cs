using System;
using System.Collections.Generic;
using System.Data;
using System.Data.Common;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Common;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.EntityFrameworkCore;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Role : IService_Role
    {
        private readonly AppDbContext _context;
        private readonly ICacheService? _cache;
        private static bool _schemaEnsured;
        private static readonly SemaphoreSlim _initLock = new(1, 1);

        private const string RolesCacheKey = "roles:all";

        public record PermissionSeedDef(string Code, string Name, string Module);

        public static readonly PermissionSeedDef[] KnownPermissionDefs = new[]
        {
            new PermissionSeedDef("dashboard.view", "Xem Tổng quan & Thống kê", "dashboard"),

            new PermissionSeedDef("products.view", "Xem sản phẩm & biến thể", "products"),
            new PermissionSeedDef("products.manage", "Thêm, sửa, xóa sản phẩm & biến thể", "products"),

            new PermissionSeedDef("orders.view", "Xem đơn hàng & xuất phiếu", "orders"),
            new PermissionSeedDef("orders.manage", "Cập nhật trạng thái & xóa đơn hàng", "orders"),

            new PermissionSeedDef("users.view", "Xem danh sách người dùng", "users"),
            new PermissionSeedDef("users.manage", "Phân quyền & khóa/mở tài khoản", "users"),

            new PermissionSeedDef("roles.view", "Xem vai trò & phân quyền", "roles"),
            new PermissionSeedDef("roles.manage", "Tạo, sửa & xóa vai trò", "roles"),

            new PermissionSeedDef("categories.view", "Xem danh mục vật tư", "categories"),
            new PermissionSeedDef("categories.manage", "Thêm, sửa & xóa danh mục", "categories"),

            new PermissionSeedDef("vouchers.view", "Xem khuyến mãi & voucher", "vouchers"),
            new PermissionSeedDef("vouchers.manage", "Tạo, sửa & xóa voucher", "vouchers"),

            new PermissionSeedDef("guides.view", "Xem tài liệu tri thức & cẩm nang", "guides"),
            new PermissionSeedDef("guides.manage", "Viết mới, sửa & xóa bài cẩm nang", "guides"),

            new PermissionSeedDef("conversations.view", "Xem lịch sử hội thoại AI", "conversations"),
            new PermissionSeedDef("conversations.manage", "Xóa phiên hội thoại AI", "conversations"),

            new PermissionSeedDef("settings.view", "Xem cấu hình hệ thống", "settings"),
            new PermissionSeedDef("settings.manage", "Lưu cấu hình hệ thống & xóa cache", "settings"),

            new PermissionSeedDef("import_export.view", "Xuất dữ liệu ra Excel", "import_export"),
            new PermissionSeedDef("import_export.manage", "Nhập dữ liệu từ Excel", "import_export"),

            new PermissionSeedDef("audit_logs.view", "Xem nhật ký hệ thống", "audit_logs"),

            new PermissionSeedDef("developer.view", "Xem cổng Nhà phát triển API", "developer"),
            new PermissionSeedDef("developer.manage", "Tạo, bật/tắt & xóa API Key", "developer")
        };

        public static readonly string[] AllKnownPermissions =
            KnownPermissionDefs.Select(x => x.Code).ToArray();

        private static readonly string[] DefaultStaffViewOnlyPermissions = new[]
        {
            "dashboard.view",
            "products.view",
            "orders.view",
            "users.view",
            "categories.view",
            "vouchers.view",
            "guides.view",
            "conversations.view"
        };

        private static readonly string[] DefaultSalesPermissions = new[]
        {
            "dashboard.view",
            "products.view",
            "orders.view",
            "orders.manage",
            "users.view",
            "vouchers.view",
            "conversations.view"
        };

        public Service_Role(AppDbContext context, ICacheService? cache = null)
        {
            _context = context;
            _cache = cache;
        }

        private class RoleExtraInfo
        {
            public Guid RoleId { get; set; }
            public string RoleName { get; set; } = string.Empty;
            public string DisplayName { get; set; } = string.Empty;
            public string Description { get; set; } = string.Empty;
            public string BadgeColor { get; set; } = "emerald";
            public bool CanAccessAdmin { get; set; }
            public bool IsSystem { get; set; }
            public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        }

        public async Task EnsureInitializedAsync()
        {
            if (_schemaEnsured) return;

            await _initLock.WaitAsync();
            try
            {
                if (_schemaEnsured) return;

                // 1. Mở rộng cột thông tin trực tiếp trên bảng Roles (không tách bảng 1-1)
                // 2. Tạo bảng Permissions (1) -- (*) RolePermissions (*) -- (1) Roles (chuẩn N-N 3NF)
                await _context.Database.ExecuteSqlRawAsync(@"
                    ALTER TABLE ""Roles"" ADD COLUMN IF NOT EXISTS ""DisplayName"" text NOT NULL DEFAULT '';
                    ALTER TABLE ""Roles"" ADD COLUMN IF NOT EXISTS ""Description"" text NOT NULL DEFAULT '';
                    ALTER TABLE ""Roles"" ADD COLUMN IF NOT EXISTS ""BadgeColor"" text NOT NULL DEFAULT 'emerald';
                    ALTER TABLE ""Roles"" ADD COLUMN IF NOT EXISTS ""CanAccessAdmin"" boolean NOT NULL DEFAULT false;
                    ALTER TABLE ""Roles"" ADD COLUMN IF NOT EXISTS ""IsSystem"" boolean NOT NULL DEFAULT false;
                    ALTER TABLE ""Roles"" ADD COLUMN IF NOT EXISTS ""UpdatedAt"" timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP;

                    DO $$
                    BEGIN
                        IF EXISTS (
                            SELECT 1 FROM information_schema.columns
                            WHERE table_schema = 'public' AND table_name = 'RolePermissions' AND column_name = 'PermissionsJson'
                        ) THEN
                            DROP TABLE ""RolePermissions"";
                        END IF;
                    END $$;

                    CREATE TABLE IF NOT EXISTS ""Permissions"" (
                        ""Id"" uuid NOT NULL PRIMARY KEY,
                        ""Code"" character varying(100) NOT NULL UNIQUE,
                        ""Name"" character varying(200) NOT NULL,
                        ""Module"" character varying(100) NOT NULL
                    );

                    CREATE TABLE IF NOT EXISTS ""RolePermissions"" (
                        ""Id"" uuid NOT NULL PRIMARY KEY,
                        ""RoleId"" uuid NOT NULL REFERENCES ""Roles""(""Id"") ON DELETE CASCADE,
                        ""PermissionId"" uuid NOT NULL REFERENCES ""Permissions""(""Id"") ON DELETE CASCADE,
                        ""CreatedAt"" timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
                        CONSTRAINT ""UQ_RolePermissions_Role_Permission"" UNIQUE (""RoleId"", ""PermissionId"")
                    );

                    CREATE INDEX IF NOT EXISTS ""IX_RolePermissions_RoleId"" ON ""RolePermissions"" (""RoleId"");
                    CREATE INDEX IF NOT EXISTS ""IX_RolePermissions_PermissionId"" ON ""RolePermissions"" (""PermissionId"");
                ");

                // Seed đầy đủ danh mục 23 quyền vào bảng Permissions
                var permissionIdByCode = await EnsurePermissionsCatalogAsync();

                // Đảm bảo Role gốc Admin & Customer tồn tại
                var existingRoles = await _context.Roles.ToListAsync();

                var adminRole = existingRoles.FirstOrDefault(r => r.RoleName.Equals("Admin", StringComparison.OrdinalIgnoreCase));
                if (adminRole == null)
                {
                    adminRole = new Role { Id = UuidV7.CreateDeterministic("Role_Admin"), RoleName = "Admin" };
                    _context.Roles.Add(adminRole);
                }

                var customerRole = existingRoles.FirstOrDefault(r => r.RoleName.Equals("Customer", StringComparison.OrdinalIgnoreCase));
                if (customerRole == null)
                {
                    customerRole = new Role { Id = UuidV7.CreateDeterministic("Role_Customer"), RoleName = "Customer" };
                    _context.Roles.Add(customerRole);
                }

                // Kiểm tra lần đầu chưa có liên kết nào trong RolePermissions thì seed thêm Staff & Sales
                var existingRpCount = await CountRolePermissionsRowsAsync();
                var staffRole = existingRoles.FirstOrDefault(r => r.RoleName.Equals("Staff", StringComparison.OrdinalIgnoreCase));
                var salesRole = existingRoles.FirstOrDefault(r => r.RoleName.Equals("Sales", StringComparison.OrdinalIgnoreCase));

                if (existingRpCount == 0)
                {
                    if (staffRole == null)
                    {
                        staffRole = new Role { Id = UuidV7.CreateDeterministic("Role_Staff"), RoleName = "Staff" };
                        _context.Roles.Add(staffRole);
                    }
                    if (salesRole == null)
                    {
                        salesRole = new Role { Id = UuidV7.CreateDeterministic("Role_Sales"), RoleName = "Sales" };
                        _context.Roles.Add(salesRole);
                    }
                }

                if (_context.ChangeTracker.HasChanges())
                {
                    await _context.SaveChangesAsync();
                }

                var roleInfoMap = await LoadRolesExtraInfoAsync();

                if (!roleInfoMap.TryGetValue(adminRole.Id, out var adminInfo) || string.IsNullOrWhiteSpace(adminInfo.DisplayName))
                {
                    await UpdateRoleColumnsAsync(
                        adminRole.Id,
                        "Quản trị viên (Toàn quyền)",
                        "Toàn quyền quản trị hệ thống, cấu hình máy chủ, phân quyền nhân sự và mọi phân hệ nghiệp vụ.",
                        "amber",
                        true,
                        true);
                }

                // Admin luôn có đủ toàn bộ quyền trong RolePermissions
                await ReplaceRolePermissionsInternalAsync(adminRole.Id, AllKnownPermissions, permissionIdByCode);

                if (!roleInfoMap.TryGetValue(customerRole.Id, out var custInfo) || string.IsNullOrWhiteSpace(custInfo.DisplayName))
                {
                    await UpdateRoleColumnsAsync(
                        customerRole.Id,
                        "Khách hàng",
                        "Tài khoản mua sắm trên website bán lẻ, theo dõi đơn mua, tích điểm và sử dụng khu vườn cá nhân.",
                        "zinc",
                        false,
                        true);
                }

                if (existingRpCount == 0)
                {
                    if (staffRole != null)
                    {
                        await UpdateRoleColumnsAsync(
                            staffRole.Id,
                            "Nhân viên (Chỉ xem)",
                            "Truy cập bảng điều khiển để tra cứu sản phẩm, đơn hàng, khách hàng và hội thoại nhưng không được thêm, sửa hay xóa.",
                            "sky",
                            true,
                            false);
                        await ReplaceRolePermissionsInternalAsync(staffRole.Id, DefaultStaffViewOnlyPermissions, permissionIdByCode);
                    }

                    if (salesRole != null)
                    {
                        await UpdateRoleColumnsAsync(
                            salesRole.Id,
                            "Nhân viên Vận đơn & CSKH",
                            "Xem sản phẩm, khách hàng, hội thoại AI và được phép cập nhật trạng thái xử lý đơn đặt hàng.",
                            "emerald",
                            true,
                            false);
                        await ReplaceRolePermissionsInternalAsync(salesRole.Id, DefaultSalesPermissions, permissionIdByCode);
                    }
                }

                // Nâng cấp hash mặc định cho các tài khoản seed ban đầu & đảm bảo tài khoản test cho Staff/Sales luôn sẵn sàng
                const string defaultBcryptHash = "$2a$11$bWh1RBJi/S8hhWFBvmK5MOnsr5FUcG2Qxk2OMtqe1HbJGTuexa9mK";
                var unhashedUsers = await _context.Users
                    .Where(u => u.Password == "hashed_password_here")
                    .ToListAsync();
                foreach (var u in unhashedUsers)
                {
                    u.Password = defaultBcryptHash;
                }

                if (staffRole != null && !await _context.Users.AnyAsync(u => u.Email == "staff@gardeners.vn"))
                {
                    _context.Users.Add(new User
                    {
                        Id = UuidV7.CreateDeterministic("User_Staff_Demo"),
                        RoleId = staffRole.Id,
                        FullName = "Phạm Minh Khoa (Nhân viên)",
                        Email = "staff@gardeners.vn",
                        Password = defaultBcryptHash,
                        Phone = "0905111222",
                        Address = "Ninh Kiều, Cần Thơ",
                        Created = DateTime.UtcNow,
                        IsActive = true,
                        IsDisable = false
                    });
                }

                if (salesRole != null && !await _context.Users.AnyAsync(u => u.Email == "sales@gardeners.vn"))
                {
                    _context.Users.Add(new User
                    {
                        Id = UuidV7.CreateDeterministic("User_Sales_Demo"),
                        RoleId = salesRole.Id,
                        FullName = "Lê Thanh Thảo (Vận đơn & CSKH)",
                        Email = "sales@gardeners.vn",
                        Password = defaultBcryptHash,
                        Phone = "0905333444",
                        Address = "Bình Thủy, Cần Thơ",
                        Created = DateTime.UtcNow,
                        IsActive = true,
                        IsDisable = false
                    });
                }

                if (_context.ChangeTracker.HasChanges())
                {
                    await _context.SaveChangesAsync();
                }

                _schemaEnsured = true;
            }
            finally
            {
                _initLock.Release();
            }
        }

        private async Task<Dictionary<string, Guid>> EnsurePermissionsCatalogAsync()
        {
            var conn = _context.Database.GetDbConnection();
            var shouldClose = conn.State != ConnectionState.Open;
            if (shouldClose) await conn.OpenAsync();
            try
            {
                foreach (var def in KnownPermissionDefs)
                {
                    await using var upsertCmd = conn.CreateCommand();
                    upsertCmd.CommandText = @"
                        INSERT INTO ""Permissions"" (""Id"", ""Code"", ""Name"", ""Module"")
                        VALUES (@id, @code, @name, @module)
                        ON CONFLICT (""Code"") DO UPDATE SET
                            ""Name"" = EXCLUDED.""Name"",
                            ""Module"" = EXCLUDED.""Module"";
                    ";
                    AddParam(upsertCmd, "@id", UuidV7.CreateDeterministic($"Perm_{def.Code}"));
                    AddParam(upsertCmd, "@code", def.Code);
                    AddParam(upsertCmd, "@name", def.Name);
                    AddParam(upsertCmd, "@module", def.Module);
                    await upsertCmd.ExecuteNonQueryAsync();
                }

                var map = new Dictionary<string, Guid>(StringComparer.OrdinalIgnoreCase);
                await using var selectCmd = conn.CreateCommand();
                selectCmd.CommandText = @"SELECT ""Id"", ""Code"" FROM ""Permissions"";";
                await using var reader = await selectCmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    map[reader.GetString(1)] = reader.GetGuid(0);
                }
                return map;
            }
            finally
            {
                if (shouldClose) await conn.CloseAsync();
            }
        }

        private async Task<int> CountRolePermissionsRowsAsync()
        {
            var conn = _context.Database.GetDbConnection();
            var shouldClose = conn.State != ConnectionState.Open;
            if (shouldClose) await conn.OpenAsync();
            try
            {
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = @"SELECT COUNT(*) FROM ""RolePermissions"";";
                var result = await cmd.ExecuteScalarAsync();
                return Convert.ToInt32(result ?? 0);
            }
            finally
            {
                if (shouldClose) await conn.CloseAsync();
            }
        }

        private async Task<Dictionary<Guid, RoleExtraInfo>> LoadRolesExtraInfoAsync()
        {
            var map = new Dictionary<Guid, RoleExtraInfo>();
            var conn = _context.Database.GetDbConnection();
            var shouldClose = conn.State != ConnectionState.Open;
            if (shouldClose) await conn.OpenAsync();
            try
            {
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = @"
                    SELECT ""Id"", ""RoleName"", ""DisplayName"", ""Description"", ""BadgeColor"", ""CanAccessAdmin"", ""IsSystem"", ""UpdatedAt""
                    FROM ""Roles"";
                ";
                await using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    var id = reader.GetGuid(0);
                    map[id] = new RoleExtraInfo
                    {
                        RoleId = id,
                        RoleName = reader.IsDBNull(1) ? "" : reader.GetString(1),
                        DisplayName = reader.IsDBNull(2) ? "" : reader.GetString(2),
                        Description = reader.IsDBNull(3) ? "" : reader.GetString(3),
                        BadgeColor = reader.IsDBNull(4) ? "emerald" : reader.GetString(4),
                        CanAccessAdmin = !reader.IsDBNull(5) && reader.GetBoolean(5),
                        IsSystem = !reader.IsDBNull(6) && reader.GetBoolean(6),
                        UpdatedAt = reader.IsDBNull(7) ? DateTime.UtcNow : reader.GetDateTime(7)
                    };
                }
            }
            finally
            {
                if (shouldClose) await conn.CloseAsync();
            }
            return map;
        }

        private async Task<Dictionary<Guid, List<string>>> LoadRolePermissionCodesMapAsync()
        {
            var map = new Dictionary<Guid, List<string>>();
            var conn = _context.Database.GetDbConnection();
            var shouldClose = conn.State != ConnectionState.Open;
            if (shouldClose) await conn.OpenAsync();
            try
            {
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = @"
                    SELECT rp.""RoleId"", p.""Code""
                    FROM ""RolePermissions"" rp
                    INNER JOIN ""Permissions"" p ON p.""Id"" = rp.""PermissionId""
                    ORDER BY p.""Code"";
                ";
                await using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    var roleId = reader.GetGuid(0);
                    var code = reader.GetString(1);
                    if (!map.TryGetValue(roleId, out var list))
                    {
                        list = new List<string>();
                        map[roleId] = list;
                    }
                    list.Add(code);
                }
            }
            finally
            {
                if (shouldClose) await conn.CloseAsync();
            }
            return map;
        }

        private async Task UpdateRoleColumnsAsync(
            Guid roleId,
            string displayName,
            string description,
            string badgeColor,
            bool canAccessAdmin,
            bool isSystem)
        {
            var conn = _context.Database.GetDbConnection();
            var shouldClose = conn.State != ConnectionState.Open;
            if (shouldClose) await conn.OpenAsync();
            try
            {
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = @"
                    UPDATE ""Roles""
                    SET ""DisplayName"" = @displayName,
                        ""Description"" = @description,
                        ""BadgeColor"" = @badgeColor,
                        ""CanAccessAdmin"" = @canAccessAdmin,
                        ""IsSystem"" = @isSystem,
                        ""UpdatedAt"" = @updatedAt
                    WHERE ""Id"" = @id;
                ";
                AddParam(cmd, "@id", roleId);
                AddParam(cmd, "@displayName", displayName ?? string.Empty);
                AddParam(cmd, "@description", description ?? string.Empty);
                AddParam(cmd, "@badgeColor", string.IsNullOrWhiteSpace(badgeColor) ? "emerald" : badgeColor);
                AddParam(cmd, "@canAccessAdmin", canAccessAdmin);
                AddParam(cmd, "@isSystem", isSystem);
                AddParam(cmd, "@updatedAt", DateTime.UtcNow);
                await cmd.ExecuteNonQueryAsync();
            }
            finally
            {
                if (shouldClose) await conn.CloseAsync();
            }
        }

        private async Task ReplaceRolePermissionsInternalAsync(
            Guid roleId,
            IEnumerable<string> permissionCodes,
            Dictionary<string, Guid>? cachedPermCatalog = null)
        {
            var permMap = cachedPermCatalog ?? await EnsurePermissionsCatalogAsync();
            var conn = _context.Database.GetDbConnection();
            var shouldClose = conn.State != ConnectionState.Open;
            if (shouldClose) await conn.OpenAsync();
            try
            {
                await using (var delCmd = conn.CreateCommand())
                {
                    delCmd.CommandText = @"DELETE FROM ""RolePermissions"" WHERE ""RoleId"" = @roleId;";
                    AddParam(delCmd, "@roleId", roleId);
                    await delCmd.ExecuteNonQueryAsync();
                }

                foreach (var code in permissionCodes.Distinct(StringComparer.OrdinalIgnoreCase))
                {
                    if (!permMap.TryGetValue(code, out var permId)) continue;
                    await using var insCmd = conn.CreateCommand();
                    insCmd.CommandText = @"
                        INSERT INTO ""RolePermissions"" (""Id"", ""RoleId"", ""PermissionId"", ""CreatedAt"")
                        VALUES (@id, @roleId, @permId, @createdAt)
                        ON CONFLICT (""RoleId"", ""PermissionId"") DO NOTHING;
                    ";
                    AddParam(insCmd, "@id", Guid.NewGuid());
                    AddParam(insCmd, "@roleId", roleId);
                    AddParam(insCmd, "@permId", permId);
                    AddParam(insCmd, "@createdAt", DateTime.UtcNow);
                    await insCmd.ExecuteNonQueryAsync();
                }
            }
            finally
            {
                if (shouldClose) await conn.CloseAsync();
            }
        }

        private static void AddParam(DbCommand cmd, string name, object value)
        {
            var p = cmd.CreateParameter();
            p.ParameterName = name;
            p.Value = value;
            cmd.Parameters.Add(p);
        }

        private static List<string> NormalizePermissions(IEnumerable<string>? rawPermissions, bool isAdminRole)
        {
            if (isAdminRole) return AllKnownPermissions.ToList();
            if (rawPermissions == null) return new List<string>();

            var validSet = new HashSet<string>(AllKnownPermissions, StringComparer.OrdinalIgnoreCase);
            var normalized = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            foreach (var p in rawPermissions)
            {
                if (string.IsNullOrWhiteSpace(p)) continue;
                var trimmed = p.Trim().ToLowerInvariant();
                if (trimmed == "*")
                {
                    foreach (var kp in AllKnownPermissions) normalized.Add(kp);
                    continue;
                }
                if (validSet.Contains(trimmed))
                {
                    normalized.Add(trimmed);
                    if (trimmed.EndsWith(".manage", StringComparison.OrdinalIgnoreCase))
                    {
                        var viewKey = trimmed.Substring(0, trimmed.Length - ".manage".Length) + ".view";
                        if (validSet.Contains(viewKey))
                        {
                            normalized.Add(viewKey);
                        }
                    }
                }
            }

            return normalized.OrderBy(x => x).ToList();
        }

        public async Task<List<DTO_RoleItem>> GetAllRolesAsync()
        {
            await EnsureInitializedAsync();

            if (_cache != null)
            {
                var cached = await _cache.GetAsync<List<DTO_RoleItem>>(RolesCacheKey);
                if (cached != null && cached.Count > 0) return cached;
            }

            var userCounts = await _context.Users
                .AsNoTracking()
                .Where(u => u.RoleId.HasValue)
                .GroupBy(u => u.RoleId!.Value)
                .Select(g => new { RoleId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.RoleId, x => x.Count);

            var nullRoleUsers = await _context.Users.AsNoTracking().CountAsync(u => !u.RoleId.HasValue);

            var roleInfos = await LoadRolesExtraInfoAsync();
            var permCodesMap = await LoadRolePermissionCodesMapAsync();
            var result = new List<DTO_RoleItem>();

            foreach (var r in roleInfos.Values)
            {
                var isAdmin = r.RoleName.Equals("Admin", StringComparison.OrdinalIgnoreCase);
                var isCustomer = r.RoleName.Equals("Customer", StringComparison.OrdinalIgnoreCase);

                var count = userCounts.TryGetValue(r.RoleId, out var c) ? c : 0;
                if (isCustomer) count += nullRoleUsers;

                permCodesMap.TryGetValue(r.RoleId, out var assignedPerms);

                result.Add(new DTO_RoleItem
                {
                    Id = r.RoleId,
                    RoleName = r.RoleName,
                    DisplayName = !string.IsNullOrWhiteSpace(r.DisplayName)
                        ? r.DisplayName
                        : (isAdmin ? "Quản trị viên (Toàn quyền)" : isCustomer ? "Khách hàng" : r.RoleName),
                    Description = !string.IsNullOrWhiteSpace(r.Description)
                        ? r.Description
                        : (isAdmin ? "Toàn quyền hệ thống" : isCustomer ? "Khách hàng mua sắm trên website" : "Vai trò phân quyền tùy chỉnh"),
                    BadgeColor = !string.IsNullOrWhiteSpace(r.BadgeColor)
                        ? r.BadgeColor
                        : (isAdmin ? "amber" : isCustomer ? "zinc" : "emerald"),
                    CanAccessAdmin = isAdmin || (!isCustomer && r.CanAccessAdmin),
                    IsSystem = isAdmin || isCustomer || r.IsSystem,
                    UserCount = count,
                    Permissions = isAdmin
                        ? new List<string> { "*" }
                        : isCustomer
                            ? new List<string>()
                            : (assignedPerms ?? new List<string>()),
                    UpdatedAt = r.UpdatedAt
                });
            }

            var ordered = result
                .OrderByDescending(r => r.RoleName.Equals("Admin", StringComparison.OrdinalIgnoreCase))
                .ThenByDescending(r => r.CanAccessAdmin)
                .ThenBy(r => r.RoleName)
                .ToList();

            if (_cache != null)
            {
                await _cache.SetAsync(RolesCacheKey, ordered, TimeSpan.FromMinutes(15));
            }

            return ordered;
        }

        public async Task<(int StatusCode, object Payload)> CreateRoleAsync(DTO_RoleUpsert dto)
        {
            await EnsureInitializedAsync();

            var roleName = (dto.RoleName ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(roleName))
            {
                return (400, new { success = false, message = "Mã / Tên định danh vai trò không được để trống." });
            }
            if (roleName.Length > 50)
            {
                return (400, new { success = false, message = "Tên định danh vai trò tối đa 50 ký tự." });
            }

            var duplicate = await _context.Roles.AnyAsync(r => r.RoleName.ToLower() == roleName.ToLower());
            if (duplicate)
            {
                return (409, new { success = false, message = $"Vai trò '{roleName}' đã tồn tại trong hệ thống." });
            }

            var displayName = string.IsNullOrWhiteSpace(dto.DisplayName) ? roleName : dto.DisplayName.Trim();
            var perms = dto.CanAccessAdmin
                ? NormalizePermissions(dto.Permissions, false)
                : new List<string>();

            var newRole = new Role
            {
                Id = Guid.NewGuid(),
                RoleName = roleName
            };

            _context.Roles.Add(newRole);
            await _context.SaveChangesAsync();

            await UpdateRoleColumnsAsync(
                newRole.Id,
                displayName,
                (dto.Description ?? string.Empty).Trim(),
                string.IsNullOrWhiteSpace(dto.BadgeColor) ? "emerald" : dto.BadgeColor.Trim(),
                dto.CanAccessAdmin && perms.Count > 0,
                false);

            await ReplaceRolePermissionsInternalAsync(newRole.Id, perms);
            await InvalidateCacheAsync();

            var all = await GetAllRolesAsync();
            var created = all.FirstOrDefault(x => x.Id == newRole.Id);
            return (201, new { success = true, message = $"Đã tạo vai trò '{displayName}' thành công.", data = created });
        }

        public async Task<(int StatusCode, object Payload)> UpdateRoleAsync(Guid id, DTO_RoleUpsert dto)
        {
            await EnsureInitializedAsync();

            var role = await _context.Roles.FirstOrDefaultAsync(r => r.Id == id);
            if (role == null)
            {
                return (404, new { success = false, message = "Không tìm thấy vai trò cần cập nhật." });
            }

            var isAdmin = role.RoleName.Equals("Admin", StringComparison.OrdinalIgnoreCase);
            var isCustomer = role.RoleName.Equals("Customer", StringComparison.OrdinalIgnoreCase);

            if (!isAdmin && !isCustomer && !string.IsNullOrWhiteSpace(dto.RoleName))
            {
                var nextName = dto.RoleName.Trim();
                if (nextName.Length > 50)
                {
                    return (400, new { success = false, message = "Tên định danh vai trò tối đa 50 ký tự." });
                }
                var duplicate = await _context.Roles.AnyAsync(r => r.Id != id && r.RoleName.ToLower() == nextName.ToLower());
                if (duplicate)
                {
                    return (409, new { success = false, message = $"Vai trò '{nextName}' đã tồn tại." });
                }
                role.RoleName = nextName;
                await _context.SaveChangesAsync();
            }

            var displayName = string.IsNullOrWhiteSpace(dto.DisplayName) ? role.RoleName : dto.DisplayName.Trim();
            var canAccessAdmin = isAdmin ? true : isCustomer ? false : dto.CanAccessAdmin;
            var perms = isAdmin
                ? AllKnownPermissions.ToList()
                : (!canAccessAdmin || isCustomer)
                    ? new List<string>()
                    : NormalizePermissions(dto.Permissions, false);

            if (!isAdmin && canAccessAdmin && perms.Count == 0)
            {
                canAccessAdmin = false;
            }

            await UpdateRoleColumnsAsync(
                role.Id,
                displayName,
                (dto.Description ?? string.Empty).Trim(),
                string.IsNullOrWhiteSpace(dto.BadgeColor) ? (isAdmin ? "amber" : "emerald") : dto.BadgeColor.Trim(),
                canAccessAdmin,
                isAdmin || isCustomer);

            await ReplaceRolePermissionsInternalAsync(role.Id, perms);
            await InvalidateCacheAsync();

            var all = await GetAllRolesAsync();
            var updated = all.FirstOrDefault(x => x.Id == role.Id);
            return (200, new { success = true, message = $"Đã cập nhật phân quyền cho vai trò '{displayName}'.", data = updated });
        }

        public async Task<(int StatusCode, object Payload)> DeleteRoleAsync(Guid id)
        {
            await EnsureInitializedAsync();

            var role = await _context.Roles.FirstOrDefaultAsync(r => r.Id == id);
            if (role == null)
            {
                return (404, new { success = false, message = "Không tìm thấy vai trò cần xóa." });
            }

            if (role.RoleName.Equals("Admin", StringComparison.OrdinalIgnoreCase) ||
                role.RoleName.Equals("Customer", StringComparison.OrdinalIgnoreCase))
            {
                return (400, new { success = false, message = "Không thể xóa vai trò gốc của hệ thống (Admin / Customer)." });
            }

            var assignedCount = await _context.Users.CountAsync(u => u.RoleId == id);
            if (assignedCount > 0)
            {
                return (400, new
                {
                    success = false,
                    message = $"Đang có {assignedCount} tài khoản thuộc vai trò '{role.RoleName}'. Vui lòng chuyển các tài khoản này sang vai trò khác trước khi xóa."
                });
            }

            _context.Roles.Remove(role);
            await _context.SaveChangesAsync();
            await InvalidateCacheAsync();

            return (200, new { success = true, message = $"Đã xóa vai trò '{role.RoleName}'." });
        }

        public async Task<DTO_UserAccessSnapshot> GetAccessByRoleNameAsync(string? roleName)
        {
            var effectiveName = string.IsNullOrWhiteSpace(roleName) ? "Customer" : roleName.Trim();
            if (effectiveName.Equals("Admin", StringComparison.OrdinalIgnoreCase))
            {
                return new DTO_UserAccessSnapshot
                {
                    RoleName = "Admin",
                    DisplayName = "Quản trị viên (Toàn quyền)",
                    CanAccessAdmin = true,
                    Permissions = new List<string> { "*" }
                };
            }

            var allRoles = await GetAllRolesAsync();
            var matched = allRoles.FirstOrDefault(r => r.RoleName.Equals(effectiveName, StringComparison.OrdinalIgnoreCase));
            if (matched == null)
            {
                return new DTO_UserAccessSnapshot
                {
                    RoleName = effectiveName,
                    DisplayName = effectiveName,
                    CanAccessAdmin = false,
                    Permissions = new List<string>()
                };
            }

            return new DTO_UserAccessSnapshot
            {
                RoleName = matched.RoleName,
                DisplayName = matched.DisplayName,
                CanAccessAdmin = matched.CanAccessAdmin,
                Permissions = matched.Permissions
            };
        }

        public async Task<DTO_UserAccessSnapshot?> GetAccessByUserIdAsync(Guid userId)
        {
            var user = await _context.Users
                .AsNoTracking()
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null || user.IsDisable) return null;

            return await GetAccessByRoleNameAsync(user.Role?.RoleName ?? "Customer");
        }

        public async Task<bool> UserHasAnyPermissionAsync(Guid userId, params string[] requiredPermissions)
        {
            var access = await GetAccessByUserIdAsync(userId);
            if (access == null || !access.CanAccessAdmin) return false;

            if (access.RoleName.Equals("Admin", StringComparison.OrdinalIgnoreCase) ||
                access.Permissions.Contains("*", StringComparer.OrdinalIgnoreCase))
            {
                return true;
            }

            if (requiredPermissions == null || requiredPermissions.Length == 0)
            {
                return access.CanAccessAdmin;
            }

            foreach (var req in requiredPermissions)
            {
                if (access.Permissions.Contains(req, StringComparer.OrdinalIgnoreCase))
                {
                    return true;
                }
                if (req.EndsWith(".view", StringComparison.OrdinalIgnoreCase))
                {
                    var manageKey = req.Substring(0, req.Length - ".view".Length) + ".manage";
                    if (access.Permissions.Contains(manageKey, StringComparer.OrdinalIgnoreCase))
                    {
                        return true;
                    }
                }
            }

            return false;
        }

        private async Task InvalidateCacheAsync()
        {
            if (_cache != null)
            {
                await _cache.RemoveAsync(RolesCacheKey);
            }
        }
    }
}
