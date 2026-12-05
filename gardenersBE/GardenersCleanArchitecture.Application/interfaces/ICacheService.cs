using System;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface ICacheService
    {
        Task<T?> GetAsync<T>(string key);
        Task SetAsync<T>(string key, T value, TimeSpan? expiry = null);
        Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> factory, TimeSpan? expiry = null);
        Task RemoveAsync(string key);
        Task RemoveByPrefixAsync(string prefix);
        Task<object> GetCacheStatsAsync();
        Task<int> ClearCacheAsync(string? prefix = null);
    }
}
