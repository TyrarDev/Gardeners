using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class SystemSetting : BaseEntity
    {
        public string Key { get; set; }
        public string Value { get; set; }
    }
}
