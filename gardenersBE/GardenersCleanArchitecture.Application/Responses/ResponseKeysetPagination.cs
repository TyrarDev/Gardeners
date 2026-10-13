using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.Responses
{
    public class ResponseKeysetPagination<T>
    {
        public IList<T> Items { get; set; } = new List<T>();
        public int PageSize { get; set; }
        public bool HasNextPage { get; set; }
        public bool HasPreviousPage { get; set; }
        public string? NextCursor { get; set; }
        public string? PreviousCursor { get; set; }
        public int? TotalCount { get; set; }
    }
}
