using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace NetOrderBackOffice.API.Data
{
    public static class DatabaseInitializer
    {
        public static async Task EnsureStoredProceduresCreatedAsync(NetOrderDbContext context)
        {
            try
            {
                Console.WriteLine("Verificando stored procedures...");

                // Verificar y crear SP_GetClientesConDeuda
                await CreateStoredProcedureIfNotExistsAsync(context, "SP_GetClientesConDeuda",
                    Path.Combine("Data", "StoredProcedures", "SP_GetClientesConDeuda.sql"));

                // Verificar y crear SP_GetClientesMayorVenta
                await CreateStoredProcedureIfNotExistsAsync(context, "SP_GetClientesMayorVenta",
                    Path.Combine("Data", "StoredProcedures", "SP_GetClientesMayorVenta.sql"));

                // Verificar y crear Web_Net_GetEfficiencyEntityData_Wrapper
                await CreateStoredProcedureIfNotExistsAsync(context, "Web_Net_GetEfficiencyEntityData_Wrapper",
                    Path.Combine("SQL", "Web_Net_GetEfficiencyEntityData_Wrapper.sql"));

                // Verificar y crear SP_ReporteVentas
                await CreateStoredProcedureIfNotExistsAsync(context, "SP_ReporteVentas",
                    Path.Combine("Data", "StoredProcedures", "SP_ReporteVentas.sql"));
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al inicializar stored procedures: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                // No lanzamos la excepción para que la aplicación pueda continuar
            }
        }

        private static async Task CreateStoredProcedureIfNotExistsAsync(NetOrderDbContext context, string spName, string relativePath)
        {
            var spExists = await CheckStoredProcedureExistsAsync(context, spName);

            if (!spExists)
            {
                Console.WriteLine($"Stored procedure {spName} no existe. Creando...");

                // Leer el archivo SQL
                var sqlFilePath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, relativePath);

                if (!File.Exists(sqlFilePath))
                {
                    Console.WriteLine($"ADVERTENCIA: Archivo SQL no encontrado en {sqlFilePath}");
                    return;
                }

                var sqlScript = await File.ReadAllTextAsync(sqlFilePath);

                // Ejecutar el script SQL para crear el stored procedure
                await context.Database.ExecuteSqlRawAsync(sqlScript);

                Console.WriteLine($"Stored procedure {spName} creado exitosamente.");
            }
            else
            {
                Console.WriteLine($"Stored procedure {spName} ya existe.");
            }
        }

        private static async Task<bool> CheckStoredProcedureExistsAsync(NetOrderDbContext context, string procedureName)
        {
            try
            {
                var sql = @"
                    SELECT COUNT(*)
                    FROM sys.objects
                    WHERE object_id = OBJECT_ID(@procedureName)
                    AND type = 'P'";

                var connection = context.Database.GetDbConnection();
                await connection.OpenAsync();

                using var command = connection.CreateCommand();
                command.CommandText = sql;
                command.Parameters.Add(new SqlParameter("@procedureName", $"dbo.{procedureName}"));

                var result = await command.ExecuteScalarAsync();
                var count = Convert.ToInt32(result);

                return count > 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error verificando stored procedure: {ex.Message}");
                return false;
            }
        }
    }
}
