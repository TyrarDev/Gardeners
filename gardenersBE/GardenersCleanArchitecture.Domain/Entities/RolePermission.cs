using System;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class RolePermission : BaseEntity
    {
        public Guid RoleId { get; set; }
        public Guid PermissionId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public virtual Role? Role { get; set; }
        public virtual Permission? Permission { get; set; }
    }
}
