using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using GardenersCleanArchitecture.Application.Converters;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Category : IService_Category
    {
        private readonly AppDbContext _context;

        public Service_Category(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<DTO_Category>> GetCategoriesAsync(string? keyword = null)
        {
            var query = _context.Categories
                .AsNoTracking()
                .Include(c => c.SubCategories)
                .Where(c => c.ParentId == null);

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(c => c.Name.ToLower().Contains(kw));
            }

            var categories = await query.ToListAsync();
            return categories.ToDtoList();
        }

        public async Task<DTO_Category?> GetCategoryByIdAsync(Guid id)
        {
            var category = await _context.Categories
                .AsNoTracking()
                .Include(c => c.SubCategories)
                .FirstOrDefaultAsync(c => c.Id == id);

            return category?.ToDto();
        }

        // =========================================================================
        // ADMIN: QUẢN LÝ DANH MỤC & NHẬP EXCEL
        // =========================================================================

        public async Task<AdminServiceResult> CreateCategoryAsync(CategoryUpsertDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tên danh mục không được để trống."));

            var trimmedName = dto.Name.Trim();
            if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == trimmedName.ToLower()))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError($"Danh mục \"{trimmedName}\" đã tồn tại."));

            if (dto.ParentId.HasValue && !await _context.Categories.AnyAsync(c => c.Id == dto.ParentId.Value))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Danh mục cha không tồn tại."));

            var category = new Category
            {
                Name = trimmedName,
                ParentId = dto.ParentId
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return AdminResponseHelper.Ok(new { success = true, data = category });
        }

        public async Task<AdminServiceResult> UpdateCategoryAsync(Guid id, CategoryUpsertDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tên danh mục không được để trống."));

            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == id);
            if (category == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("danh mục"));

            if (dto.ParentId.HasValue && dto.ParentId.Value == id)
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Danh mục cha không thể là chính danh mục này."));

            var trimmedName = dto.Name.Trim();
            if (await _context.Categories.AnyAsync(c => c.Id != id && c.Name.ToLower() == trimmedName.ToLower()))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError($"Tên danh mục \"{trimmedName}\" đã được sử dụng."));

            category.Name = trimmedName;
            category.ParentId = dto.ParentId;

            await _context.SaveChangesAsync();
            return AdminResponseHelper.Ok(new { success = true, data = category });
        }

        public async Task<AdminServiceResult> DeleteCategoryAsync(Guid id)
        {
            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == id);
            if (category == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("danh mục"));

            var subCount = await _context.Categories.CountAsync(c => c.ParentId == id);
            if (subCount > 0)
            {
                return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                    $"Không thể xóa danh mục \"{category.Name}\" vì đang có {subCount} danh mục con phụ thuộc. Vui lòng chuyển hoặc xóa các danh mục con trước.",
                    "Categories", "FK_Categories_Categories_ParentId"));
            }

            var productCount = await _context.Products.CountAsync(p => p.CategoryId == id);
            if (productCount > 0)
            {
                return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                    $"Không thể xóa danh mục \"{category.Name}\" vì đang chứa {productCount} sản phẩm vật tư. Vui lòng chuyển các sản phẩm sang danh mục khác trước.",
                    "Categories", "FK_Products_Categories_CategoryId"));
            }

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();
            return AdminResponseHelper.Ok(new { success = true, message = $"Đã xóa danh mục \"{category.Name}\"." });
        }

        private async Task<(List<ImportFieldError> FieldErrors, int ErrorRowCount)> ValidateCategoriesInternalAsync(List<CategoryImportRow> rows)
        {
            var existing = await _context.Categories.AsNoTracking().ToListAsync();
            var existingNames = new HashSet<string>(existing.Select(c => c.Name.Trim()), StringComparer.OrdinalIgnoreCase);
            var seenInFile = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            var fieldErrors = new List<ImportFieldError>();

            for (var i = 0; i < rows.Count; i++)
            {
                var line = i + 2;
                var name = rows[i].Name?.Trim() ?? string.Empty;
                var parentName = rows[i].ParentName?.Trim() ?? string.Empty;

                if (string.IsNullOrEmpty(name))
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Tên danh mục",
                        FieldKey = "name",
                        Value = rows[i].Name,
                        Message = "Thiếu tên danh mục (trường bắt buộc)."
                    });
                }
                else
                {
                    if (name.Length > 200)
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tên danh mục",
                            FieldKey = "name",
                            Value = name,
                            Message = "Tên danh mục vượt quá 200 ký tự."
                        });
                    }
                    if (existingNames.Contains(name))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tên danh mục",
                            FieldKey = "name",
                            Value = name,
                            Message = $"Danh mục \"{name}\" đã tồn tại trong cơ sở dữ liệu."
                        });
                    }
                    else if (seenInFile.TryGetValue(name, out var prevLine))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tên danh mục",
                            FieldKey = "name",
                            Value = name,
                            Message = $"Tên danh mục \"{name}\" bị trùng với dòng {prevLine} trong file."
                        });
                    }
                    else
                    {
                        seenInFile[name] = line;
                    }
                }

                if (!string.IsNullOrEmpty(parentName))
                {
                    if (!string.IsNullOrEmpty(name) && string.Equals(name, parentName, StringComparison.OrdinalIgnoreCase))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Danh mục cha",
                            FieldKey = "parentName",
                            Value = parentName,
                            Message = "Danh mục cha không được trùng với chính tên danh mục."
                        });
                    }
                    else if (!existingNames.Contains(parentName) && !seenInFile.ContainsKey(parentName))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Danh mục cha",
                            FieldKey = "parentName",
                            Value = parentName,
                            Message = $"Không tìm thấy danh mục cha \"{parentName}\" trong cơ sở dữ liệu (hoặc các dòng phía trên)."
                        });
                    }
                }
            }

            var errorRowCount = fieldErrors.Select(e => e.Row).Distinct().Count();
            return (fieldErrors, errorRowCount);
        }

        public async Task<AdminServiceResult> ValidateCategoriesImportAsync(List<CategoryImportRow>? rows)
        {
            if (rows == null || rows.Count == 0) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("File không có dòng dữ liệu nào để kiểm tra."));
            if (rows.Count > 2000) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tối đa 2000 dòng cho mỗi lần nhập."));

            var (fieldErrors, errorRowCount) = await ValidateCategoriesInternalAsync(rows);
            return AdminResponseHelper.Ok(new
            {
                valid = fieldErrors.Count == 0,
                totalRows = rows.Count,
                validRows = rows.Count - errorRowCount,
                errorRows = errorRowCount,
                fieldErrors,
                errors = fieldErrors.Select(e => $"Dòng {e.Row} • [{e.Field}]: {e.Message}").ToList()
            });
        }

        public async Task<AdminServiceResult> ImportCategoriesAsync(List<CategoryImportRow>? rows)
        {
            if (rows == null || rows.Count == 0) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("File không có dòng dữ liệu nào để nhập."));
            if (rows.Count > 2000) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tối đa 2000 dòng cho mỗi lần nhập."));

            var (fieldErrors, errorRowCount) = await ValidateCategoriesInternalAsync(rows);
            if (fieldErrors.Count > 0)
            {
                return AdminResponseHelper.Bad(new
                {
                    success = false,
                    statusCode = 400,
                    status = "BadRequest",
                    errorCode = "ERR_VALIDATION_FAILED",
                    errorName = "Dữ liệu nhập không hợp lệ",
                    message = $"Phát hiện {fieldErrors.Count} lỗi tại {errorRowCount} dòng. Vui lòng sửa trước khi nhập.",
                    fieldErrors,
                    errors = fieldErrors.Select(e => $"Dòng {e.Row} • [{e.Field}]: {e.Message}").ToList()
                });
            }

            var existing = await _context.Categories.ToListAsync();
            var created = 0;

            for (var i = 0; i < rows.Count; i++)
            {
                var name = rows[i].Name!.Trim();
                Guid? parentId = null;
                var parentName = rows[i].ParentName?.Trim();
                if (!string.IsNullOrEmpty(parentName))
                {
                    var parent = existing.First(c => string.Equals(c.Name.Trim(), parentName, StringComparison.OrdinalIgnoreCase));
                    parentId = parent.Id;
                }

                var cat = new Category { Name = name, ParentId = parentId };
                _context.Categories.Add(cat);
                existing.Add(cat);
                created++;
            }

            await _context.SaveChangesAsync();
            return AdminResponseHelper.Ok(new { success = true, created, skipped = 0, errors = Array.Empty<string>(), fieldErrors = Array.Empty<ImportFieldError>() });
        }
    }
}
