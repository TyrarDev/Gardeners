using System;
using System.ComponentModel.DataAnnotations;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public abstract class BaseEntity
    {
        [Key]
        public Guid Id { get; set; } = Guid.CreateVersion7();
        //public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        //public DateTime? UpdatedAt { get; set; }
        //public bool IsDeleted { get; set; } = false;
    }
}
