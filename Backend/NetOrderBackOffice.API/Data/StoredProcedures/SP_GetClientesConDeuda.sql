CREATE PROCEDURE [dbo].[SP_GetClientesConDeuda]
    @PageNumber INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;

    -- CTE para calcular totales de deuda por cliente
    WITH ClientesDeuda AS (
        SELECT
            c.CodCliente,
            c.Nombre,
            c.Telefono,
            c.Mail,
            c.CalleNum,
            c.status,
            ISNULL(SUM(d.saldo), 0) AS TotalDeuda,
            ISNULL(SUM(CASE WHEN d.venci_fecha < GETDATE() THEN d.saldo ELSE 0 END), 0) AS TotalVencido,
            ISNULL(SUM(CASE WHEN d.venci_fecha >= GETDATE() OR d.venci_fecha IS NULL THEN d.saldo ELSE 0 END), 0) AS TotalAVencer,
            COUNT(d.numero_compro) AS CantidadDocumentos,
            ISNULL(AVG(CASE
                WHEN d.venci_fecha < GETDATE()
                THEN DATEDIFF(DAY, d.venci_fecha, GETDATE())
                ELSE 0
            END), 0) AS DiasPromedioVencido
        FROM Cliente c
        INNER JOIN Documento d ON c.CodCliente = d.cliente
        WHERE (c.status IS NULL OR c.status = 0)
          AND (d.status IS NULL OR d.status = 0)
          AND d.saldo IS NOT NULL
        GROUP BY c.CodCliente, c.Nombre, c.Telefono, c.Mail, c.CalleNum, c.status
        HAVING SUM(d.saldo) > 0
    ),
    ClientesDeudaOrdenados AS (
        SELECT
            *,
            ROW_NUMBER() OVER (ORDER BY TotalDeuda DESC) AS RowNum
        FROM ClientesDeuda
    )
    SELECT
        CodCliente,
        Nombre,
        Telefono,
        Mail,
        CalleNum,
        status AS Status,
        TotalDeuda,
        TotalVencido,
        TotalAVencer,
        CantidadDocumentos,
        DiasPromedioVencido,
        (SELECT COUNT(*) FROM ClientesDeuda) AS TotalCount
    FROM ClientesDeudaOrdenados
    WHERE RowNum BETWEEN ((@PageNumber - 1) * @PageSize + 1) AND (@PageNumber * @PageSize)
    ORDER BY TotalDeuda DESC;
END
