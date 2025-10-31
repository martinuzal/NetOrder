CREATE PROCEDURE [dbo].[SP_GetClientesMayorVenta]
    @PageNumber INT = 1,
    @PageSize INT = 10,
    @FechaDesde DATETIME = NULL,
    @FechaHasta DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Si no se proporcionan fechas, usar últimos 24 meses
    IF @FechaDesde IS NULL
        SET @FechaDesde = DATEADD(MONTH, -24, GETDATE());

    IF @FechaHasta IS NULL
        SET @FechaHasta = GETDATE();

    -- CTE para calcular totales de venta por cliente
    WITH ClientesVenta AS (
        SELECT
            c.CodCliente,
            c.Nombre,
            c.Telefono,
            c.Mail,
            c.CalleNum,
            c.status,
            ISNULL(SUM(pd.Cantidad * pd.PrecioVenta), 0) AS TotalVentas,
            COUNT(DISTINCT CONCAT(p.UserID, '-', p.CodPedido)) AS CantidadPedidos,
            ISNULL(AVG(pd.Cantidad * pd.PrecioVenta), 0) AS TicketPromedio
        FROM Cliente c
        INNER JOIN Pedido p ON c.CodCliente = p.CodCliente
        INNER JOIN PedidoDetalle pd ON p.UserID = pd.UserID AND p.CodPedido = pd.CodPedido
        WHERE (c.status IS NULL OR c.status = 0)
          AND (p.status IS NULL OR p.status = 0)
          AND (pd.status IS NULL OR pd.status = 0)
          AND p.dates >= @FechaDesde
          AND p.dates <= @FechaHasta
        GROUP BY c.CodCliente, c.Nombre, c.Telefono, c.Mail, c.CalleNum, c.status
        HAVING SUM(pd.Cantidad * pd.PrecioVenta) > 0
    ),
    ClientesVentaOrdenados AS (
        SELECT
            *,
            ROW_NUMBER() OVER (ORDER BY TotalVentas DESC) AS RowNum
        FROM ClientesVenta
    )
    SELECT
        CodCliente,
        Nombre,
        Telefono,
        Mail,
        CalleNum,
        status AS Status,
        TotalVentas,
        CantidadPedidos,
        TicketPromedio,
        (SELECT COUNT(*) FROM ClientesVenta) AS TotalCount
    FROM ClientesVentaOrdenados
    WHERE RowNum BETWEEN ((@PageNumber - 1) * @PageSize + 1) AND (@PageNumber * @PageSize)
    ORDER BY TotalVentas DESC;
END
