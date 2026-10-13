using Microsoft.AspNetCore.Http;

namespace GardenersCleanArchitecture.Application.Responses
{
    public class ResponseObject<T>
    {
        public int Status { get; set; }
        public string Message { get; set; } = string.Empty;
        public T? Data { get; set; }

        public ResponseObject() { }

        public ResponseObject(int status, string message, T? data = default)
        {
            Status = status;
            Message = message;
            Data = data;
        }

        public ResponseObject<T> ResponseObjectSuccess(string message, T? data = default)
        {
            return new ResponseObject<T>(StatusCodes.Status200OK, message, data);
        }

        public ResponseObject<T> ResponseObjectError(int status, string message, T? data = default)
        {
            return new ResponseObject<T>(status, message, data);
        }
    }
}
