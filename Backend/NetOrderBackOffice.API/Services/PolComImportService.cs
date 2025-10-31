using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;
using OfficeOpenXml;
using System.Globalization;

namespace NetOrderBackOffice.API.Services
{
    public class PolComImportService
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<PolComImportService> _logger;

        public PolComImportService(NetOrderDbContext context, ILogger<PolComImportService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<ImportPolComResponseDTO> ImportarAsync(Stream fileStream, string tipo, string fileName)
        {
            var response = new ImportPolComResponseDTO();
            var errores = new List<string>();

            try
            {
                using var package = new ExcelPackage(fileStream);
                var worksheet = package.Workbook.Worksheets[0];

                if (worksheet == null)
                {
                    response.Success = false;
                    response.Mensaje = "El archivo no contiene hojas de trabajo.";
                    return response;
                }

                var rowCount = worksheet.Dimension?.Rows ?? 0;
                if (rowCount <= 1)
                {
                    response.Success = false;
                    response.Mensaje = "El archivo no contiene datos.";
                    return response;
                }

                response.TotalRegistros = rowCount - 1; // Excluir header

                switch (tipo.ToLower())
                {
                    case "precios":
                        await ImportarPreciosAsync(worksheet, response, errores);
                        break;
                    case "bonificaciones":
                        await ImportarBonificacionesAsync(worksheet, response, errores);
                        break;
                    case "descuentos":
                        await ImportarDescuentosAsync(worksheet, response, errores);
                        break;
                    default:
                        response.Success = false;
                        response.Mensaje = "Tipo de importación no válido.";
                        return response;
                }

                response.Errores = errores;
                response.RegistrosConError = errores.Count;
                response.RegistrosProcesados = response.TotalRegistros - response.RegistrosConError;
                response.Success = response.RegistrosProcesados > 0;
                response.Mensaje = response.Success
                    ? $"Se procesaron {response.RegistrosProcesados} registros de {tipo}."
                    : "No se pudo procesar ningún registro.";

                return response;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al importar archivo: {Message}", ex.Message);
                response.Success = false;
                response.Mensaje = $"Error al procesar el archivo: {ex.Message}";
                return response;
            }
        }

        private async Task ImportarPreciosAsync(ExcelWorksheet worksheet, ImportPolComResponseDTO response, List<string> errores)
        {
            var rowCount = worksheet.Dimension.Rows;

            for (int row = 2; row <= rowCount; row++)
            {
                try
                {
                    var codProducto = GetCellValue(worksheet, row, "CodProducto");
                    var precioTotalStr = GetCellValue(worksheet, row, "PrecioTotal");
                    var moneda = GetCellValue(worksheet, row, "Moneda");

                    if (string.IsNullOrWhiteSpace(codProducto) || string.IsNullOrWhiteSpace(precioTotalStr) || string.IsNullOrWhiteSpace(moneda))
                    {
                        errores.Add($"Fila {row}: Faltan campos obligatorios (CodProducto, PrecioTotal, Moneda)");
                        continue;
                    }

                    if (!decimal.TryParse(precioTotalStr, NumberStyles.Any, CultureInfo.InvariantCulture, out decimal precioTotal))
                    {
                        errores.Add($"Fila {row}: PrecioTotal no es un número válido");
                        continue;
                    }

                    var precio = new PolComPrecios
                    {
                        CodProducto = codProducto,
                        CodCliente = GetCellValue(worksheet, row, "CodCliente"),
                        CliPrecioGpoCod = GetCellValue(worksheet, row, "CliPrecioGpoCod"),
                        PrecioTotal = precioTotal,
                        Moneda = moneda,
                        PrecAplicaDesde = GetDateValue(worksheet, row, "FechaDesde"),
                        PrecAplicaHasta = GetDateValue(worksheet, row, "FechaHasta"),
                        CantDesde = GetDecimalValue(worksheet, row, "CantDesde"),
                        CantHasta = GetDecimalValue(worksheet, row, "CantHasta")
                    };

                    _context.PolComPrecios.Add(precio);
                }
                catch (Exception ex)
                {
                    errores.Add($"Fila {row}: {ex.Message}");
                }
            }

            if (errores.Count < rowCount - 1)
            {
                await _context.SaveChangesAsync();
            }
        }

        private async Task ImportarBonificacionesAsync(ExcelWorksheet worksheet, ImportPolComResponseDTO response, List<string> errores)
        {
            var rowCount = worksheet.Dimension.Rows;

            for (int row = 2; row <= rowCount; row++)
            {
                try
                {
                    var codProducto = GetCellValue(worksheet, row, "CodProducto");
                    var bonProdCode = GetCellValue(worksheet, row, "BonProdCode");
                    var bonProdCantStr = GetCellValue(worksheet, row, "BonProdCant");
                    var cantMinimaStr = GetCellValue(worksheet, row, "CantMinima");

                    if (string.IsNullOrWhiteSpace(codProducto) || string.IsNullOrWhiteSpace(bonProdCode) ||
                        string.IsNullOrWhiteSpace(bonProdCantStr) || string.IsNullOrWhiteSpace(cantMinimaStr))
                    {
                        errores.Add($"Fila {row}: Faltan campos obligatorios (CodProducto, BonProdCode, BonProdCant, CantMinima)");
                        continue;
                    }

                    if (!decimal.TryParse(bonProdCantStr, NumberStyles.Any, CultureInfo.InvariantCulture, out decimal bonProdCant) ||
                        !decimal.TryParse(cantMinimaStr, NumberStyles.Any, CultureInfo.InvariantCulture, out decimal cantMinima))
                    {
                        errores.Add($"Fila {row}: BonProdCant o CantMinima no son números válidos");
                        continue;
                    }

                    var bonificacion = new PolComBonifica
                    {
                        CodProducto = codProducto,
                        CodCliente = GetCellValue(worksheet, row, "CodCliente"),
                        BonProdCode = bonProdCode,
                        BonProdCant = bonProdCant,
                        CantMinima = cantMinima,
                        BonAplicaDesde = GetDateValue(worksheet, row, "FechaDesde"),
                        BonAplicaHasta = GetDateValue(worksheet, row, "FechaHasta")
                    };

                    _context.PolComBonifica.Add(bonificacion);
                }
                catch (Exception ex)
                {
                    errores.Add($"Fila {row}: {ex.Message}");
                }
            }

            if (errores.Count < rowCount - 1)
            {
                await _context.SaveChangesAsync();
            }
        }

        private async Task ImportarDescuentosAsync(ExcelWorksheet worksheet, ImportPolComResponseDTO response, List<string> errores)
        {
            var rowCount = worksheet.Dimension.Rows;

            for (int row = 2; row <= rowCount; row++)
            {
                try
                {
                    var codProducto = GetCellValue(worksheet, row, "CodProducto");
                    var descTotalStr = GetCellValue(worksheet, row, "DescTotal");
                    var moneda = GetCellValue(worksheet, row, "Moneda");

                    if (string.IsNullOrWhiteSpace(codProducto) || string.IsNullOrWhiteSpace(descTotalStr) || string.IsNullOrWhiteSpace(moneda))
                    {
                        errores.Add($"Fila {row}: Faltan campos obligatorios (CodProducto, DescTotal, Moneda)");
                        continue;
                    }

                    if (!decimal.TryParse(descTotalStr, NumberStyles.Any, CultureInfo.InvariantCulture, out decimal descTotal))
                    {
                        errores.Add($"Fila {row}: DescTotal no es un número válido");
                        continue;
                    }

                    var descuento = new PolComDescuento
                    {
                        CodProducto = codProducto,
                        CodCliente = GetCellValue(worksheet, row, "CodCliente"),
                        DescTotal = descTotal,
                        Moneda = moneda,
                        CantDesde = GetDecimalValue(worksheet, row, "CantDesde"),
                        CantHasta = GetDecimalValue(worksheet, row, "CantHasta"),
                        DescAplicaDesde = GetDateValue(worksheet, row, "FechaDesde"),
                        DescAplicaHasta = GetDateValue(worksheet, row, "FechaHasta")
                    };

                    _context.PolComDescuento.Add(descuento);
                }
                catch (Exception ex)
                {
                    errores.Add($"Fila {row}: {ex.Message}");
                }
            }

            if (errores.Count < rowCount - 1)
            {
                await _context.SaveChangesAsync();
            }
        }

        private string GetCellValue(ExcelWorksheet worksheet, int row, string columnName)
        {
            var colIndex = GetColumnIndex(worksheet, columnName);
            if (colIndex == 0) return string.Empty;

            var value = worksheet.Cells[row, colIndex].Value;
            return value?.ToString()?.Trim() ?? string.Empty;
        }

        private decimal? GetDecimalValue(ExcelWorksheet worksheet, int row, string columnName)
        {
            var value = GetCellValue(worksheet, row, columnName);
            if (string.IsNullOrWhiteSpace(value)) return null;

            if (decimal.TryParse(value, NumberStyles.Any, CultureInfo.InvariantCulture, out decimal result))
                return result;

            return null;
        }

        private DateTime? GetDateValue(ExcelWorksheet worksheet, int row, string columnName)
        {
            var colIndex = GetColumnIndex(worksheet, columnName);
            if (colIndex == 0) return null;

            var value = worksheet.Cells[row, colIndex].Value;

            if (value == null) return null;

            if (value is DateTime dt)
                return dt;

            if (DateTime.TryParse(value.ToString(), out DateTime result))
                return result;

            return null;
        }

        private int GetColumnIndex(ExcelWorksheet worksheet, string columnName)
        {
            var columnCount = worksheet.Dimension?.Columns ?? 0;

            for (int col = 1; col <= columnCount; col++)
            {
                var headerValue = worksheet.Cells[1, col].Value?.ToString()?.Trim();
                if (string.Equals(headerValue, columnName, StringComparison.OrdinalIgnoreCase))
                {
                    return col;
                }
            }

            return 0;
        }
    }
}
