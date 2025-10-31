CREATE PROCEDURE [dbo].[SP_ReporteVisitas]
    @FechaDesde DATETIME = NULL,
    @FechaHasta DATETIME = NULL,
    @GroupBy NVARCHAR(20) = 'vendedor' -- 'vendedor', 'cliente', or 'periodo'
AS
BEGIN
    SET NOCOUNT ON;

    -- Si no se proporcionan fechas, usar últimos 3 meses
    IF @FechaDesde IS NULL
        SET @FechaDesde = DATEADD(MONTH, -3, GETDATE());

    IF @FechaHasta IS NULL
        SET @FechaHasta = GETDATE();

    -- Reporte agrupado por Vendedor
    IF @GroupBy = 'vendedor'
    BEGIN
        SELECT
            ISNULL(v.codVendedor, '') AS CodVendedor,
            ISNULL(vd.Nombre, '') AS NombreVendedor,
            '' AS CodCliente,
            '' AS NombreCliente,
            COUNT(*) AS TotalVisitas,
            SUM(CASE WHEN v.tomoPedido = 1 THEN 1 ELSE 0 END) AS VisitasConPedido,
            SUM(CASE WHEN v.tomoCobranza = 1 THEN 1 ELSE 0 END) AS VisitasConCobranza,
            ISNULL(SUM(v.importePedido), 0) AS ImporteTotalPedidos,
            ISNULL(SUM(v.importeCobrado), 0) AS ImporteTotalCobrado,
            CASE
                WHEN COUNT(*) > 0 THEN CAST(SUM(CASE WHEN v.tomoPedido = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100
                ELSE 0
            END AS PorcentajeEfectividad,
            '' AS Periodo
        FROM Visita v
        LEFT JOIN Vendedor vd ON v.codVendedor = vd.CodVendedor
        WHERE (v.status = 0 OR v.status IS NULL)
          AND v.dates >= @FechaDesde
          AND v.dates <= @FechaHasta
        GROUP BY v.codVendedor, vd.Nombre
        ORDER BY TotalVisitas DESC;
    END

    -- Reporte agrupado por Cliente
    ELSE IF @GroupBy = 'cliente'
    BEGIN
        SELECT
            '' AS CodVendedor,
            '' AS NombreVendedor,
            ISNULL(v.codcliente, '') AS CodCliente,
            ISNULL(c.Nombre, '') AS NombreCliente,
            COUNT(*) AS TotalVisitas,
            SUM(CASE WHEN v.tomoPedido = 1 THEN 1 ELSE 0 END) AS VisitasConPedido,
            SUM(CASE WHEN v.tomoCobranza = 1 THEN 1 ELSE 0 END) AS VisitasConCobranza,
            ISNULL(SUM(v.importePedido), 0) AS ImporteTotalPedidos,
            ISNULL(SUM(v.importeCobrado), 0) AS ImporteTotalCobrado,
            CASE
                WHEN COUNT(*) > 0 THEN CAST(SUM(CASE WHEN v.tomoPedido = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100
                ELSE 0
            END AS PorcentajeEfectividad,
            '' AS Periodo
        FROM Visita v
        LEFT JOIN Cliente c ON v.codcliente = c.CodCliente
        WHERE (v.status = 0 OR v.status IS NULL)
          AND v.dates >= @FechaDesde
          AND v.dates <= @FechaHasta
        GROUP BY v.codcliente, c.Nombre
        ORDER BY TotalVisitas DESC;
    END

    -- Reporte agrupado por Período (Mes-Año)
    ELSE IF @GroupBy = 'periodo'
    BEGIN
        SELECT
            '' AS CodVendedor,
            '' AS NombreVendedor,
            '' AS CodCliente,
            '' AS NombreCliente,
            COUNT(*) AS TotalVisitas,
            SUM(CASE WHEN v.tomoPedido = 1 THEN 1 ELSE 0 END) AS VisitasConPedido,
            SUM(CASE WHEN v.tomoCobranza = 1 THEN 1 ELSE 0 END) AS VisitasConCobranza,
            ISNULL(SUM(v.importePedido), 0) AS ImporteTotalPedidos,
            ISNULL(SUM(v.importeCobrado), 0) AS ImporteTotalCobrado,
            CASE
                WHEN COUNT(*) > 0 THEN CAST(SUM(CASE WHEN v.tomoPedido = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100
                ELSE 0
            END AS PorcentajeEfectividad,
            FORMAT(v.dates, 'yyyy-MM') AS Periodo
        FROM Visita v
        WHERE (v.status = 0 OR v.status IS NULL)
          AND v.dates >= @FechaDesde
          AND v.dates <= @FechaHasta
        GROUP BY FORMAT(v.dates, 'yyyy-MM')
        ORDER BY Periodo;
    END
END
