CREATE OR ALTER PROCEDURE Web_Net_GetEfficiencyEntityData_Wrapper
    @entityTypeCode INT = 0,
    @installCode INT = 0,
    @clientCode NVARCHAR(50) = '',
    @sellerCode NVARCHAR(50) = '',
    @maxRows INT = 100000,
    @dateFrom NVARCHAR(50) = '',
    @dateTo NVARCHAR(50) = '',
    @webUserCode INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    -- Crear tabla temporal para almacenar resultados del SP original
    CREATE TABLE #TempResults (
        entityCode NVARCHAR(100),
        entityTypeCode INT,
        entityTypeName NVARCHAR(100),
        internalIndex BIGINT,
        installCode INT,
        description NVARCHAR(MAX),
        genericData NVARCHAR(MAX),
        date NVARCHAR(50),
        clientCode NVARCHAR(50),
        clientName NVARCHAR(200),
        clientBusinessName NVARCHAR(200),
        clientStreetOrZip NVARCHAR(200),
        clientLocation NVARCHAR(200),
        clientState NVARCHAR(100),
        clientPhone NVARCHAR(50),
        clientSellerCode NVARCHAR(50),
        clientGenerics NVARCHAR(MAX),
        sellerCode NVARCHAR(50),
        sellerName NVARCHAR(200),
        sellerLaboratoryCode NVARCHAR(50),
        sellerInitialDate NVARCHAR(50),
        detailsPageURL NVARCHAR(500),
        geoY FLOAT,
        geoX FLOAT,
        precision INT
    );

    -- Insertar resultados del SP original en la tabla temporal
    INSERT INTO #TempResults
    EXEC Web_Net_GetEfficiencyEntityData
        @entityTypeCode = @entityTypeCode,
        @installCode = @installCode,
        @clientCode = @clientCode,
        @sellerCode = @sellerCode,
        @maxRows = @maxRows,
        @dateFrom = @dateFrom,
        @dateTo = @dateTo,
        @webUserCode = @webUserCode;

    -- Retornar resultados con tipos CAST a BIGINT para todos los enteros
    SELECT
        CAST(entityCode AS NVARCHAR(100)) as entityCode,
        CAST(entityTypeCode AS BIGINT) as entityTypeCode,
        CAST(entityTypeName AS NVARCHAR(100)) as entityTypeName,
        CAST(internalIndex AS BIGINT) as internalIndex,
        CAST(installCode AS BIGINT) as installCode,
        CAST(description AS NVARCHAR(MAX)) as description,
        CAST(genericData AS NVARCHAR(MAX)) as genericData,
        CAST(date AS NVARCHAR(50)) as date,
        CAST(clientCode AS NVARCHAR(50)) as clientCode,
        CAST(clientName AS NVARCHAR(200)) as clientName,
        CAST(clientBusinessName AS NVARCHAR(200)) as clientBusinessName,
        CAST(clientStreetOrZip AS NVARCHAR(200)) as clientStreetOrZip,
        CAST(clientLocation AS NVARCHAR(200)) as clientLocation,
        CAST(clientState AS NVARCHAR(100)) as clientState,
        CAST(clientPhone AS NVARCHAR(50)) as clientPhone,
        CAST(clientSellerCode AS NVARCHAR(50)) as clientSellerCode,
        CAST(clientGenerics AS NVARCHAR(MAX)) as clientGenerics,
        CAST(sellerCode AS NVARCHAR(50)) as sellerCode,
        CAST(sellerName AS NVARCHAR(200)) as sellerName,
        CAST(sellerLaboratoryCode AS NVARCHAR(50)) as sellerLaboratoryCode,
        CAST(sellerInitialDate AS NVARCHAR(50)) as sellerInitialDate,
        CAST(detailsPageURL AS NVARCHAR(500)) as detailsPageURL,
        geoY,
        geoX,
        CAST(precision AS BIGINT) as precision
    FROM #TempResults;

    -- Limpiar tabla temporal
    DROP TABLE #TempResults;
END
