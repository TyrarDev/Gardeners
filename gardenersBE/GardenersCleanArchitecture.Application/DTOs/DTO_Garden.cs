using System;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class GardenCropDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public DateTime SownDate { get; set; }
        public int SproutDays { get; set; }
        public int TransplantDays { get; set; }
        public int FertilizeDays { get; set; }
        public int HarvestDays { get; set; }
        public string Sunlight { get; set; } = string.Empty;
        public string Watering { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
    }
}
