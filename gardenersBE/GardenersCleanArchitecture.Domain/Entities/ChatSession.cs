using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class ChatSession : BaseEntity
    {
        public string SessionToken { get; set; }
        public string? Title { get; set; }
        public string? IpAddress { get; set; }
        public Guid? UserId { get; set; }
        public virtual User? User { get; set; }
    }
}
