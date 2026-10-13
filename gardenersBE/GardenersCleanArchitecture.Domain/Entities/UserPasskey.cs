using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class UserPasskey : BaseEntity
    {
        public Guid UserId { get; set; }
        public string CredentialId { get; set; }
        public string PublicKey { get; set; }
        public int SignCount { get; set; }
        public string DeviceName { get; set; }
        public DateTime CreateAt { get; set; }

        public virtual User? User { get; set; }
    }
}
