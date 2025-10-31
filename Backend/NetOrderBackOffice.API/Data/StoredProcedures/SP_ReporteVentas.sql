CREATE PROCEDURE [dbo].[SP_ReporteVentas]
    @FechaDesde DATETIME = NULL,
    @FechaHasta DATETIME = NULL,
    @GroupBy NVARCHAR(20) = 'cliente' -- 'cliente', 'vendedor', or 'periodo'
AS
BEGIN
    SET NOCOUNT ON;

    -- Si no se proporcionan fechas, usar últimos 3 meses
    IF @FechaDesde IS NULL
        SET @FechaDesde = DATEADD(MONTH, -3, GETDATE());

    IF @FechaHasta IS NULL
        SET @FechaHasta = GETDATE();

    -- Reporte agrupado por Cliente
    IF @GroupBy = 'cliente'
    BEGIN
        SELECT
            c.CodCliente,
            c.Nombre AS NombreCliente,
            '' AS CodVendedor,
            '' AS NombreVendedor,
            ISNULL(SUM(pd.Cantidad * pd.PrecioVenta), 0) AS TotalVentas,
            COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido)) AS CantidadPedidos,
            CASE
                WHEN COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido)) > 0
                THEN ISNULL(SUM(pd.Cantidad * pd.PrecioVenta), 0) / COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido))
                ELSE 0
            END AS TicketPromedio,
            '' AS Periodo
        FROM Cliente c
        INNER JOIN Pedido p ON c.CodCliente = p.CodCliente
        INNER JOIN PedidoDetalle pd ON p.UserID = pd.UserID AND p.CodPedido = pd.CodPedido
        WHERE (c.status IS NULL OR c.status = 0)
          AND (p.status IS NULL OR p.status = 0)
          AND (pd.status IS NULL OR pd.status = 0)
          AND p.dates >= @FechaDesde
          AND p.dates <= @FechaHasta
        GROUP BY c.CodCliente, c.Nombre
        ORDER BY TotalVentas DESC;
    END

    -- Reporte agrupado por Vendedor
    ELSE IF @GroupBy = 'vendedor'
    BEGIN
        SELECT
            '' AS CodCliente,
            '' AS NombreCliente,
            v.CodVendedor,
            v.Nombre AS NombreVendedor,
            ISNULL(SUM(pd.Cantidad * pd.PrecioVenta), 0) AS TotalVentas,
            COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido)) AS CantidadPedidos,
            CASE
                WHEN COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido)) > 0
                THEN ISNULL(SUM(pd.Cantidad * pd.PrecioVenta), 0) / COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido))
                ELSE 0
            END AS TicketPromedio,
            '' AS Periodo
        FROM Vendedor v
        INNER JOIN Pedido p ON v.CodVendedor = p.CodVendedor
        INNER JOIN PedidoDetalle pd ON p.UserID = pd.UserID AND p.CodPedido = pd.CodPedido
        WHERE (v.status IS NULL OR v.status = 0)
          AND (p.status IS NULL OR p.status = 0)
          AND (pd.status IS NULL OR pd.status = 0)
          AND p.dates >= @FechaDesde
          AND p.dates <= @FechaHasta
        GROUP BY v.CodVendedor, v.Nombre
        ORDER BY TotalVentas DESC;
    END

    -- Reporte agrupado por Período (Mes-Año)
    ELSE IF @GroupBy = 'periodo'
    BEGIN
        SELECT
            '' AS CodCliente,
            '' AS NombreCliente,
            '' AS CodVendedor,
            '' AS NombreVendedor,
            ISNULL(SUM(pd.Cantidad * pd.PrecioVenta), 0) AS TotalVentas,
            COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido)) AS CantidadPedidos,
            CASE
                WHEN COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido)) > 0
                THEN ISNULL(SUM(pd.Cantidad * pd.PrecioVenta), 0) / COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido))
                ELSE 0
            END AS TicketPromedio,
            FORMAT(p.dates, 'yyyy-MM') AS Periodo
        FROM Pedido p
        INNER JOIN PedidoDetalle pd ON p.UserID = pd.UserID AND p.CodPedido = pd.CodPedido
        WHERE (p.status IS NULL OR p.status = 0)
          AND (pd.status IS NULL OR pd.status = 0)
          AND p.dates >= @FechaDesde
          AND p.dates <= @FechaHasta
        GROUP BY FORMAT(p.dates, 'yyyy-MM')
        ORDER BY Periodo;
    END
END
