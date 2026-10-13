using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class ChatMessage : BaseEntity
    {
        public Guid ChatSessionId { get; set; }
        public string Role { get; set; }
        public string Contents { get; set; }
        public virtual ChatSession? ChatSession { get; set; }
    }
}
