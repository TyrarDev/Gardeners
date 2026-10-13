using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.Responses
{
    public class ResponsePagination<T>
    {
        public IList<T> Items { get; set; } = new List<T>();
        public int CurrentPage { get; set; }
        public int TotalPages { get; set; }
        public int PageSize { get; set; }
        public int TotalItems { get; set; }
    }
}
