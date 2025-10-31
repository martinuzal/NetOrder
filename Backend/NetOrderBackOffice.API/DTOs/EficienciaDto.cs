using System.Text.Json.Serialization;

namespace NetOrderBackOffice.API.DTOs
{
    public class EficienciaDto
    {
        // Nombres exactos de las columnas del stored procedure (camelCase)
        public string entityCode { get; set; } = string.Empty;
        public long entityTypeCode { get; set; }  // using long to handle both INT and BIGINT
        public string entityTypeName { get; set; } = string.Empty;
        public long internalIndex { get; set; }  // using long to handle both INT and BIGINT
        public long installCode { get; set; }  // using long to handle both INT and BIGINT
        public string? description { get; set; }
        public string? genericData { get; set; }
        public string? date { get; set; }  // Cambiado a string porque el SP lo devuelve como string
        public string? clientCode { get; set; }
        public string? clientName { get; set; }
        public string? clientBusinessName { get; set; }
        public string? clientStreetOrZip { get; set; }
        public string? clientLocation { get; set; }
        public string? clientState { get; set; }
        public string? clientPhone { get; set; }
        public string? clientSellerCode { get; set; }
        public string? clientGenerics { get; set; }
        public string? sellerCode { get; set; }
        public string? sellerName { get; set; }
        public string? sellerLaboratoryCode { get; set; }
        public string? sellerInitialDate { get; set; }  // Cambiado a string porque el SP lo devuelve como string
        public string? detailsPageURL { get; set; }
        public double? geoY { get; set; }
        public double? geoX { get; set; }
        public long precision { get; set; }  // using long to handle both INT and BIGINT

        // Propiedades para compatibilidad con frontend (ignoradas en serialización JSON)
        [JsonIgnore]
        public string EntityCode => entityCode;
        [JsonIgnore]
        public long EntityTypeCode => entityTypeCode;
        [JsonIgnore]
        public string EntityTypeName => entityTypeName;
        [JsonIgnore]
        public long InternalIndex => internalIndex;
        [JsonIgnore]
        public long InstallCode => installCode;
        [JsonIgnore]
        public string? Description => description;
        [JsonIgnore]
        public string? GenericData => genericData;
        [JsonIgnore]
        public string? Date => date;
        [JsonIgnore]
        public string? ClientCode => clientCode;
        [JsonIgnore]
        public string? ClientName => clientName;
        [JsonIgnore]
        public string? ClientBusinessName => clientBusinessName;
        [JsonIgnore]
        public string? ClientStreetOrZip => clientStreetOrZip;
        [JsonIgnore]
        public string? ClientLocation => clientLocation;
        [JsonIgnore]
        public string? ClientState => clientState;
        [JsonIgnore]
        public string? ClientPhone => clientPhone;
        [JsonIgnore]
        public string? ClientSellerCode => clientSellerCode;
        [JsonIgnore]
        public string? ClientGenerics => clientGenerics;
        [JsonIgnore]
        public string? SellerCode => sellerCode;
        [JsonIgnore]
        public string? SellerName => sellerName;
        [JsonIgnore]
        public string? SellerLaboratoryCode => sellerLaboratoryCode;
        [JsonIgnore]
        public string? SellerInitialDate => sellerInitialDate;
        [JsonIgnore]
        public string? DetailsPageURL => detailsPageURL;
        [JsonIgnore]
        public double? GeoY => geoY;
        [JsonIgnore]
        public double? GeoX => geoX;
        [JsonIgnore]
        public long Precision => precision;
    }

    public class EficienciaFilterDto
    {
        public int EntityTypeCode { get; set; } = 0; // 0 = todos, 1 = visita, 2 = cobranza, 3 = pedido, 4 = recibo, 5 = devolución
        public int InstallCode { get; set; } = 0;
        public string ClientCode { get; set; } = string.Empty;
        public string SellerCode { get; set; } = string.Empty;
        public int MaxRows { get; set; } = 100000;
        public string DateFrom { get; set; } = string.Empty;
        public string DateTo { get; set; } = string.Empty;
        public int WebUserCode { get; set; } = 0;
    }
}
