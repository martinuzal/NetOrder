USE [NetOrderGuatemalaLeteragoAxa]
GO
/****** Object:  Table [dbo].[Cliente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Cliente](
	[CodCliente] [varchar](10) NOT NULL,
	[Nombre] [varchar](100) NULL,
	[RazonSocial] [varchar](50) NULL,
	[CalleNum] [varchar](50) NULL,
	[Localidad] [varchar](50) NULL,
	[Provincia] [varchar](50) NULL,
	[Telefono] [varchar](50) NULL,
	[CodCanal] [varchar](3) NULL,
	[CodVendedor] [varchar](10) NULL,
	[Sucursal] [varchar](3) NULL,
	[generico1] [varchar](255) NULL,
	[generico2] [varchar](255) NULL,
	[generico3] [varchar](255) NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
	[Precio] [varchar](255) NULL,
	[Descuento] [varchar](255) NULL,
	[Bonificacion] [varchar](255) NULL,
	[Mail] [varchar](250) NULL,
	[DescuentoCabecera] [int] NULL,
 CONSTRAINT [PK_Cliente] PRIMARY KEY CLUSTERED 
(
	[CodCliente] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[NotificacionCobranza]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[NotificacionCobranza](
	[codInstalacion] [int] NOT NULL,
	[codcliente] [varchar](10) NOT NULL,
	[fechahora] [datetime] NOT NULL,
	[codVendedor] [varchar](10) NULL,
	[sucursal] [varchar](15) NOT NULL,
	[nroRecibo] [varchar](20) NOT NULL,
	[cobradoEfectivo] [float] NOT NULL,
	[cobradoCheque] [float] NOT NULL,
	[cobradoChequeDiferido] [float] NOT NULL,
	[cobradoOtros] [float] NOT NULL,
	[dates] [datetime] NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
	[fechaAlta] [datetime] NOT NULL,
	[userID] [int] NOT NULL,
	[EXPORTED] [int] NULL,
 CONSTRAINT [PK_NotificacionCobranza] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codcliente] ASC,
	[fechahora] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Vendedor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Vendedor](
	[CodVendedor] [varchar](10) NOT NULL,
	[Nombre] [varchar](50) NULL,
	[CodLab] [varchar](3) NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
	[Telefono] [nvarchar](30) NULL,
	[Email] [nvarchar](50) NULL,
 CONSTRAINT [PK_Vendedor] PRIMARY KEY CLUSTERED 
(
	[CodVendedor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_CobranzasView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[Net_CobranzasView]
AS
SELECT     TOP (10) cob.CODINSTALACION AS codInstalacion, cob.CODCLIENTE AS codCliente, cob.CODVENDEDOR AS codVendedor, cli.Nombre AS clienteName, 
                      ven.Nombre AS vendedorName, cob.SUCURSAL AS sucursal, cob.NRORECIBO AS nroRecibo, cob.COBRADOEFECTIVO AS cobradoEfectivo, 
                      cob.COBRADOCHEQUE AS cobradoCheque, cob.COBRADOCHEQUEDIFERIDO AS cobradoChequeDiferido, cob.COBRADOOTROS AS cobradoOtros, 
                      cob.FECHAALTA AS fechaAlta, cob.FECHAHORA AS fechaHora, cob.DATES AS dates, cob.STATUS AS status
FROM         dbo.NOTIFICACIONCOBRANZA AS cob INNER JOIN
                      dbo.Cliente AS cli ON cob.CODCLIENTE = cli.CodCliente INNER JOIN
                      dbo.Vendedor AS ven ON cob.CODVENDEDOR = ven.CodVendedor
GO
/****** Object:  View [dbo].[_Net_User]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE VIEW [dbo].[_Net_User]
AS
SELECT     *
FROM         [NetOrderCAMaster].dbo._Net_User
GO
/****** Object:  View [dbo].[_Net_UserParameter]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE VIEW [dbo].[_Net_UserParameter]
AS
SELECT     *
FROM         [NetOrderCAMaster].dbo._Net_UserParameter
GO
/****** Object:  View [dbo].[usersForMail]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE  view [dbo].[usersForMail]
as

select p2.userid, p2.name as username, p3.codvendedor, p3.nombre as vendedorname
from [_Net_UserParameter] p1
inner join [_Net_User] p2 on p1.userid = p2.userid 
inner join [Vendedor] p3 on p3.codvendedor = p1.paramvalue  collate database_default
where 
	(paramname = 'vendedor' OR paramname = 'Supervisor')
	and p2.active = 1




GO
/****** Object:  Table [dbo].[Recibo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Recibo](
	[codInstalacion] [int] NOT NULL,
	[codRecibo] [int] NOT NULL,
	[codVendedor] [varchar](10) NULL,
	[dates] [datetime] NULL,
	[fechaAlta] [datetime] NULL,
	[stamp] [timestamp] NULL,
	[status] [bit] NULL,
	[exported] [bit] NULL,
	[codCliente] [varchar](10) NULL,
	[totalValor] [float] NOT NULL,
	[totalDocumento] [float] NOT NULL,
	[balance] [float] NOT NULL,
	[descPorciento] [float] NULL,
	[descValor] [float] NULL,
	[totalDescuento] [float] NULL,
 CONSTRAINT [PK_Recibo_1] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codRecibo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_RecibosTotalView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[Net_RecibosTotalView]  
AS  
SELECT     rec.codInstalacion, rec.codRecibo, rec.codVendedor, rec.codCliente, cli.Nombre AS clienteName, ven.Nombre AS vendedorName, rec.dates, rec.fechaAlta,   
                      rec.totalValor AS totalValue, rec.totalDocumento AS totalDocument, rec.balance, rec.descPorciento, rec.descValor AS descValue, rec.exported, rec.status,   
                      totaldescuento AS totalDesc  
FROM         dbo.Recibo AS rec LEFT OUTER JOIN  
                      dbo.Cliente AS cli ON rec.codCliente = cli.CodCliente INNER JOIN  
                      dbo.Vendedor AS ven ON rec.codVendedor = ven.CodVendedor
GO
/****** Object:  Table [dbo].[Reci_aplica]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Reci_aplica](
	[codInstalacion] [int] NOT NULL,
	[codrecibo] [int] NOT NULL,
	[codCliente] [varchar](10) NOT NULL,
	[compro_tipo] [varchar](1) NOT NULL,
	[sucur] [varchar](3) NULL,
	[numero_compro] [varchar](20) NOT NULL,
	[saldo_anterior] [float] NULL,
	[saldo] [float] NULL,
	[descuento1_porc] [float] NULL,
	[stamp] [timestamp] NULL,
	[status] [bit] NULL,
	[exported] [bit] NULL,
	[importecobrado] [float] NOT NULL,
	[descuento2_valor] [float] NULL,
	[vencido] [bit] NULL,
	[totalDescuento] [float] NULL,
	[importeImputado] [float] NULL,
	[descuentoTotal] [float] NULL,
	[valorIVA] [float] NULL,
	[numero_origen] [int] NULL,
	[compro_codi] [varchar](50) NULL,
 CONSTRAINT [PK_Reci_aplica] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codrecibo] ASC,
	[codCliente] ASC,
	[compro_tipo] ASC,
	[numero_compro] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Documento]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Documento](
	[cliente] [varchar](10) NOT NULL,
	[compro_tipo] [varchar](1) NOT NULL,
	[venci_fecha] [datetime] NULL,
	[fecha_compro] [datetime] NULL,
	[sucur] [varchar](3) NULL,
	[compro_codi] [varchar](5) NULL,
	[importe] [float] NULL,
	[saldo] [float] NULL,
	[vende] [varchar](10) NULL,
	[numero_compro] [varchar](20) NOT NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
	[valorIVA] [float] NULL,
	[numero_origen] [varchar](50) NULL,
	[nroFiscal] [varchar](50) NULL,
 CONSTRAINT [PK_Documento] PRIMARY KEY CLUSTERED 
(
	[cliente] ASC,
	[compro_tipo] ASC,
	[numero_compro] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_RecibosDocsView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[Net_RecibosDocsView]
AS
SELECT DISTINCT 
                      rec.codInstalacion, rec.codRecibo, doc.compro_tipo AS comproTipo, doc.numero_compro AS numeroCompro, rec.codVendedor, rec.codCliente, 
                      cli.Nombre AS clienteName, ven.Nombre AS vendedorName, rec.dates, rec.fechaAlta, rec.totalValor AS totalValue, rec.totalDocumento AS totalDocument, rec.balance, 
                      rec.descPorciento, rec.descValor AS descValue, rec.exported, rec.status, doc.compro_tipo AS docComproTipo, doc.sucur AS docSucursal, 
                      doc.numero_compro AS docNumeroCompro, doc.saldo AS docSaldoAnterior, doc.descuento1_porc AS docDescuento1_Porc, 
                      doc.importecobrado AS docImporteCobrado, doc.descuento2_valor AS docDescuento2_valor, doc.vencido AS docVencido, doc.exported AS docExported, 
                      doc.status AS docStatus, doc2.venci_fecha AS fechaVence, doc2.fecha_compro AS fechaCompra, (doc.importecobrado - doc.descuento2_valor) 
                      - doc.importecobrado * doc.descuento1_porc / 100 AS subtotal
FROM         dbo.Recibo AS rec INNER JOIN
                      dbo.Reci_aplica AS doc ON rec.codRecibo = doc.codrecibo AND rec.codInstalacion = doc.codInstalacion INNER JOIN
                      dbo.Cliente AS cli ON rec.codCliente = cli.CodCliente INNER JOIN
                      dbo.Vendedor AS ven ON rec.codVendedor = ven.CodVendedor INNER JOIN
                      dbo.Documento AS doc2 ON doc.numero_compro = doc2.numero_compro
GO
/****** Object:  Table [dbo].[Reci_Valor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Reci_Valor](
	[codInstalacion] [int] NOT NULL,
	[codrecibo] [int] NOT NULL,
	[codDetalle] [int] NOT NULL,
	[valo_tipo] [char](1) NULL,
	[valor_codi] [varchar](5) NULL,
	[valor_fecha] [datetime] NULL,
	[valor_numero] [nvarchar](20) NULL,
	[valor_Banco] [varchar](5) NULL,
	[valor_Importe] [float] NULL,
	[stamp] [timestamp] NULL,
	[status] [bit] NULL,
	[exported] [bit] NULL,
	[valor_fechaVto] [datetime] NULL,
 CONSTRAINT [PK_Reci_Valores] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codrecibo] ASC,
	[codDetalle] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_RecibosView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[Net_RecibosView]
AS
SELECT     TOP (10) rec.codInstalacion, rec.codRecibo, rec.codVendedor, rec.codCliente, cli.Nombre AS clienteName, ven.Nombre AS vendedorName, rec.dates, rec.fechaAlta, 
                      rec.totalValor AS totalValue, rec.totalDocumento AS totalDocument, rec.balance, rec.descPorciento, rec.descValor AS descValue, rec.exported, rec.status, 
                      doc.compro_tipo AS docComproTipo, doc.sucur AS docSucursal, doc.numero_compro AS docNumeroCompro, doc.saldo AS docSaldoAnterior, 
                      doc.descuento1_porc AS docDescuento1_Porc, doc.importecobrado AS docImporteCobrado, doc.descuento2_valor AS docDescuento2_valor, 
                      doc.vencido AS docVencido, doc.exported AS docExported, doc.status AS docStatus, val.codDetalle AS valCodDetalle, val.valo_tipo AS valValoTipo, 
                      val.valor_fecha AS valValorFecha, val.valo_tipo AS valValorTipo, val.valor_numero AS valValorNumero, val.valor_Banco AS valValorBanco, 
                      val.valor_Importe AS valValorImporte, val.exported AS valExported, val.status AS valStatus
FROM         dbo.Recibo AS rec LEFT OUTER JOIN
                      dbo.Reci_aplica AS doc ON rec.codRecibo = doc.codrecibo LEFT OUTER JOIN
                      dbo.Reci_Valor AS val ON rec.codRecibo = val.codrecibo LEFT OUTER JOIN
                      dbo.Cliente AS cli ON rec.codCliente = cli.CodCliente INNER JOIN
                      dbo.Vendedor AS ven ON rec.codVendedor = ven.CodVendedor
GO
/****** Object:  Table [dbo].[Banco]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Banco](
	[code] [varchar](5) NOT NULL,
	[description] [varchar](30) NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Bancos] PRIMARY KEY CLUSTERED 
(
	[code] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[TipoValor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[TipoValor](
	[valo_tipo] [char](1) NOT NULL,
	[descripcion] [varchar](30) NOT NULL,
	[status] [char](1) NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_TipoValores] PRIMARY KEY CLUSTERED 
(
	[valo_tipo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Valor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Valor](
	[valor_codi] [varchar](5) NOT NULL,
	[valo_tipo] [char](1) NOT NULL,
	[descripcion] [varchar](30) NOT NULL,
	[validate] [varchar](1) NULL,
	[status] [char](1) NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Valores] PRIMARY KEY CLUSTERED 
(
	[valor_codi] ASC,
	[valo_tipo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_RecibosValuesView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[Net_RecibosValuesView]
AS
SELECT DISTINCT 
                      rec.codInstalacion, rec.codRecibo, val.codDetalle, rec.codVendedor, rec.codCliente, cli.Nombre AS clienteName, ven.Nombre AS vendedorName, rec.dates, 
                      rec.fechaAlta, rec.totalValor AS totalValue, rec.totalDocumento AS totalDocument, rec.balance, rec.descPorciento, rec.descValor AS descValue, rec.exported, rec.status, 
                      val.codDetalle AS valCodDetalle, val.valor_fecha AS valValorFecha, tval.descripcion AS valValorTipo, val.valor_numero AS valValorNumero, 
                      val2.descripcion AS valorCodiDescription, ISNULL(val.valor_Banco, '') AS valValorBanco, val.valor_Importe AS valValorImporte, val.exported AS valExported, 
                      val.status AS valStatus, ISNULL(ban.description, '') AS valBanDescription

FROM         
       dbo.Recibo AS rec 
       INNER JOIN dbo.Reci_Valor AS val ON rec.codRecibo = val.codrecibo AND rec.codInstalacion = val.codInstalacion 
       INNER JOIN dbo.Cliente AS cli ON rec.codCliente = cli.CodCliente 
       INNER JOIN dbo.Vendedor AS ven ON rec.codVendedor = ven.CodVendedor 
       INNER JOIN dbo.TipoValor AS tval ON val.valo_tipo = tval.valo_tipo 
       INNER JOIN dbo.Valor AS val2 ON val.valor_codi = val2.valor_codi 
       LEFT OUTER JOIN dbo.Banco AS ban ON val.valor_Banco = ban.code
GO
/****** Object:  Table [dbo].[DevoMotivos]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DevoMotivos](
	[codMotivo] [varchar](6) NOT NULL,
	[descripcion] [varchar](30) NULL,
	[vendible] [bit] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_DEVOMOTIVO] PRIMARY KEY CLUSTERED 
(
	[codMotivo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Devolucion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Devolucion](
	[codDevolucion] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[CodVendedor] [varchar](10) NULL,
	[codCliente] [varchar](10) NOT NULL,
	[comproCodi] [varchar](6) NULL,
	[sucursal] [varchar](6) NULL,
	[nrofactura] [varchar](20) NULL,
	[dates] [datetime] NOT NULL,
	[exported] [bit] NOT NULL,
	[vendible] [bit] NOT NULL,
	[origen] [varchar](25) NOT NULL,
	[codMotivo] [varchar](6) NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
	[nroReclamo] [varchar](20) NULL,
	[mailSent] [bit] NULL,
	[mailSentDate] [datetime] NULL,
	[codConjunto] [varchar](10) NULL,
 CONSTRAINT [PK_Devolucion] PRIMARY KEY CLUSTERED 
(
	[codDevolucion] ASC,
	[codInstalacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[devoMotivoAxa]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[devoMotivoAxa](
	[codMotivo] [varchar](255) NULL,
	[descripcion] [varchar](255) NULL,
	[tipo] [varchar](255) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[devolucionDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[devolucionDetalle](
	[codDevolucion] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[codProducto] [varchar](30) NOT NULL,
	[codMotivo] [varchar](6) NOT NULL,
	[cantidad] [int] NOT NULL,
	[fraccion] [int] NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
	[lote] [varchar](20) NOT NULL,
 CONSTRAINT [PK_DEVOLUCIONDETALLE] PRIMARY KEY CLUSTERED 
(
	[codDevolucion] ASC,
	[codInstalacion] ASC,
	[codProducto] ASC,
	[codMotivo] ASC,
	[lote] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_VWDevolucionAX]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO






CREATE VIEW [dbo].[Net_VWDevolucionAX]  
AS  
SELECT  '{16}' + ';' + '<>' + ';' + CONVERT(VARCHAR, [d].[dates], 23) + ';'
        + '['+CAST([d].[codDevolucion] AS VARCHAR)+'-'+CAST([d].[codInstalacion] AS VARCHAR)+']' + ';' + CONVERT(VARCHAR(10), [d].[codCliente]) + ';'
        --+ '['+[d].[nroReclamo]+']' + ';' + CONVERT(VARCHAR(10), [d].[codCliente]) + ';'
        + [c].[Nombre] + ';' + ISNULL([dd].[codProducto],'') + ';' + '' + ';' + CONVERT(VARCHAR(250), ISNULL([dd].[lote],'')) + ';'
        + CONVERT(VARCHAR(250), ISNULL(CASE WHEN [dd].[cantidad] = 0 THEN [dd].[fraccion] ELSE [dd].[cantidad] END,'')) + ';'
        + CONVERT(VARCHAR(10), ISNULL(CASE WHEN [dd].[fraccion] = 0 THEN 0 ELSE 1 END,'')) + ';'
        + CONVERT(VARCHAR(20), ISNULL([dma].[codMotivo], '')) + ';'
        + CONVERT(VARCHAR(250), ROW_NUMBER() OVER ( ORDER BY [d].[codDevolucion] ))
        --+ ';' +ISNULL([d].[codConjunto],'') + ';' + ISNULL(CONVERT(VARCHAR,[d].codDevolucion),'') + ';' + '' + ';' + '' + ';' + '' + ';' + '' AS Expr1 ,
        + ';' +ISNULL([d].[codConjunto],'') + ';' + CASE WHEN [d].[nroReclamo]='undefined' THEN 'N/A' ELSE [d].[nroReclamo] END
		+ ';' + '' + ';' + '' + ';' + '' + ';' + '' AS Expr1 ,
        [d].[exported]

FROM    [dbo].[Devolucion] [d] (NOLOCK)
        LEFT JOIN [dbo].[devolucionDetalle] [dd] (NOLOCK) ON [dd].[codDevolucion] = [d].[codDevolucion]
                                                     AND [d].[codInstalacion] = [dd].[codInstalacion]
        INNER JOIN [dbo].[Cliente] [c] (NOLOCK) ON [c].[CodCliente] = [d].[codCliente]
		LEFT JOIN [dbo].[DevoMotivos] [dm] ON [dm].[codMotivo] = [dd].[codMotivo]
		LEFT JOIN [dbo].[devoMotivoAxa] [dma] ON LEFT([dma].[codMotivo],6) = [dm].[codMotivo]
WHERE   [d].[exported] = 0
        AND [d].[status] = 0




GO
/****** Object:  Table [dbo].[ClienteDireccion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ClienteDireccion](
	[codCliente] [varchar](10) NOT NULL,
	[CodDireccion] [varchar](10) NOT NULL,
	[direccion] [varchar](255) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_ClienteDireccion] PRIMARY KEY CLUSTERED 
(
	[codCliente] ASC,
	[CodDireccion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_PedidoApprovalState]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_PedidoApprovalState](
	[UserID] [int] NOT NULL,
	[CodPedido] [int] NOT NULL,
	[ApprovalStateID] [int] NULL,
	[LastAdvice] [datetime] NULL,
	[ApprovalWebUserID] [int] NULL,
	[ApprovalDateTime] [datetime] NULL,
 CONSTRAINT [PK__Net_PedidoApprovalState] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC,
	[CodPedido] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Bonificacion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Bonificacion](
	[CodBonificacion] [varchar](50) NOT NULL,
	[CodProducto] [varchar](30) NULL,
	[CantReq] [int] NULL,
	[CantBon] [int] NULL,
	[Porc] [float] NULL,
	[Nego] [int] NULL,
	[Mostrar] [bit] NULL,
	[CodCanal] [varchar](5) NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Bonificacion] PRIMARY KEY CLUSTERED 
(
	[CodBonificacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Pedido]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Pedido](
	[UserID] [int] NOT NULL,
	[CodPedido] [int] NOT NULL,
	[CodInstalacion] [int] NULL,
	[CodCliente] [varchar](10) NULL,
	[CodVendedor] [varchar](10) NULL,
	[exported] [bit] NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
	[Descuento] [float] NULL,
	[numeroOC] [varchar](25) NULL,
	[CodDireccion] [varchar](10) NULL,
	[TipoPedido] [varchar](50) NULL,
	[observaciones] [varchar](8000) NULL,
	[onlineUserid] [int] NULL,
	[CodConjunto] [nvarchar](20) NULL,
	[CodDependiente] [int] NULL,
	[CodInstalacionDependiente] [int] NULL,
 CONSTRAINT [PK_Pedido] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC,
	[CodPedido] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PedidoDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PedidoDetalle](
	[UserID] [int] NOT NULL,
	[CodPedido] [int] NOT NULL,
	[CodProducto] [varchar](30) NOT NULL,
	[Cantidad] [int] NULL,
	[CantBonif] [int] NULL,
	[PrecioLista] [float] NULL,
	[PrecioVenta] [float] NULL,
	[Descuento] [float] NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_PedidoDetalle] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC,
	[CodPedido] ASC,
	[CodProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_VWPedidoAX]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO





CREATE VIEW [dbo].[Net_VWPedidoAX]  
AS  
SELECT     '{2};[' +   
     CONVERT(VARCHAR(20), pedido.userid) + '|' +  
     CONVERT(VARCHAR(20), pedido.codPedido) + '|' +  
     CONVERT(VARCHAR,PedidoDetalle.codProducto) + '];' + 
     CONVERT(VARCHAR(10), dbo.Pedido.dates, 103) + ';' + CONVERT(VARCHAR,RTRIM(LTRIM(dbo.Pedido.CodCliente)))   
     + ';' + ';' + ';' + 'UN;' + '0;' + CONVERT(VARCHAR,RTRIM(LTRIM(dbo.Pedido.CodVendedor))) + ';'
	 --	   + CONVERT(VARCHAR, CONVERT(DECIMAL(18, 2), dbo.PedidoDetalle.PrecioVenta))   ---Leon Modi	fique para que no mande el precio y en su lugar coloque un cama separadora
     + ';' + CONVERT(VARCHAR,RTRIM(LTRIM(STR(dbo.PedidoDetalle.Cantidad)))) + ';' + ';' + 
	 CONVERT(VARCHAR,(CASE WHEN [dbo].[_Net_User].[Name] LIKE 'KEY%' THEN 'KeyAccount' ELSE '' END)) +';' + 
	 ISNULL([Pedido].[CodConjunto],'') +';' + CONVERT(VARCHAR,Pedido.CodDireccion) + ';' + 
	 CONVERT(VARCHAR,RTRIM(LTRIM(dbo.Pedido.CodCliente)))   
     + ';' + ';' + CONVERT(VARCHAR,dbo.PedidoDetalle.CodProducto) + ';' + '<>;'   
	 + CAST(Pedido.CodInstalacion AS VARCHAR) + '-' + CAST(Pedido.codPedido AS VARCHAR) + '|' +
	 CONVERT(VARCHAR,RTRIM(LTRIM(dbo.Pedido.numeroOC)))+ ';' + ';' +
	CASE 
		WHEN dbo.PedidoDetalle.CantBonif > 0 THEN  CONVERT(VARCHAR,RTRIM(LTRIM(STR(dbo.PedidoDetalle.CantBonif))))   
		WHEN dbo.PedidoDetalle.CantBonif = 0 AND (SELECT TOP 1 codbonificacion FROM Bonificacion WHERE status=0 AND CodProducto = PedidoDetalle.CodProducto AND CodCanal = cliente.codcanal AND CantReq <= pedidodetalle.Cantidad) IS NOT NULL
		THEN  CONVERT(VARCHAR,RTRIM(LTRIM(STR(-1))))   
		ELSE  CONVERT(VARCHAR,RTRIM(LTRIM(STR( 0))))   
	END + 
	 ';' + CONVERT(VARCHAR, CONVERT(DECIMAL(18, 2), CONVERT(VARCHAR,ISNULL(dbo.PedidoDetalle.Descuento, 0)))) + ';;;;;;;;;;'
	   + ISNULL(pedido.observaciones,'') + ';' AS Expr1, pedido.exported 
   ,
		'  @codPedido='      + convert(varchar(10), pedido.CodPedido) +
		', @codInstalacion=' + convert(varchar(10), pedido.CodInstalacion) 
	    as rowid
  
  
FROM         dbo.Pedido   
   INNER JOIN dbo.PedidoDetalle ON dbo.Pedido.CodPedido = dbo.PedidoDetalle.CodPedido AND dbo.Pedido.UserID = dbo.PedidoDetalle.UserID   
   --INNER JOIN dbo.ClienteDireccion ON dbo.Pedido.CodCliente = dbo.ClienteDireccion.codCliente AND ClienteDireccion.coddireccion = pedido.coddireccion  /*****ESTAN IMPORTANDO EL CODIGO DE CLIENTE CON EL CODIGO DE DIRECCION REVSAR******/
   INNER JOIN dbo.ClienteDireccion ON ClienteDireccion.coddireccion = pedido.coddireccion  
   INNER JOIN dbo.Cliente ON cliente.codcliente = pedido.CodCliente
   INNER JOIN [dbo].[_Net_User] ON [_Net_User].[UserID] = [Pedido].[UserID]    
   LEFT OUTER JOIN dbo._Net_PedidoApprovalState ON   
       dbo._Net_PedidoApprovalState.UserID = dbo.Pedido.UserID AND   
                      dbo._Net_PedidoApprovalState.CodPedido = dbo.Pedido.CodPedido  
WHERE  
     (dbo.Pedido.exported = 0)  AND   
 (dbo.Pedido.status = 0)  AND (dbo._Net_PedidoApprovalState.ApprovalStateID IS NULL OR dbo._Net_PedidoApprovalState.ApprovalStateID IN (2, 4))  
 
  
  


GO
/****** Object:  Table [dbo].[DevoProducto]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DevoProducto](
	[codProducto] [varchar](30) NOT NULL,
	[codBarra] [varchar](50) NULL,
	[descripcion] [varchar](60) NULL,
	[codLab] [varchar](3) NULL,
	[activo] [bit] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_DevoProducto] PRIMARY KEY CLUSTERED 
(
	[codProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[InventarioDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[InventarioDetalle](
	[codInventario] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[codProducto] [varchar](30) NOT NULL,
	[lote] [varchar](30) NOT NULL,
	[cantidad] [int] NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
	[codTipoAccion] [int] NULL,
	[tipoAccionDesde] [datetime] NULL,
	[tipoAccionHasta] [datetime] NULL,
	[observaciones] [nvarchar](max) NULL,
 CONSTRAINT [PK_INVENTARIODETALLE] PRIMARY KEY CLUSTERED 
(
	[codInventario] ASC,
	[codInstalacion] ASC,
	[codProducto] ASC,
	[lote] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[TipoDeAccion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[TipoDeAccion](
	[codTipoAccion] [int] NOT NULL,
	[descripcion] [nvarchar](max) NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_TipoDeAccion] PRIMARY KEY CLUSTERED 
(
	[codTipoAccion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  View [dbo].[_Net_InventarioDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE VIEW  [dbo].[_Net_InventarioDetalle]  
AS  
SELECT       
	InventarioDetalle.codInventario,
	InventarioDetalle.codInstalacion,
	InventarioDetalle.codInstalacion AS Userid,
	p.codProducto AS CodProducto,
	p.descripcion AS DescProducto,
	ISNULL(InventarioDetalle.lote, '') AS lote,
	InventarioDetalle.cantidad,
	InventarioDetalle.codTipoAccion,
	TipoDeAccion.descripcion AS DescTipoAccion,
	InventarioDetalle.observaciones,
	InventarioDetalle.tipoAccionDesde,
	InventarioDetalle.tipoAccionHasta
FROM           
	InventarioDetalle   
	INNER JOIN  dbo.DevoProducto P ON P.CodProducto = InventarioDetalle.CodProducto  
	LEFT JOIN TipoDeAccion ON TipoDeAccion.codTipoAccion = InventarioDetalle.codTipoAccion
WHERE
	InventarioDetalle.status=0
GO
/****** Object:  View [dbo].[Net_VWPedido]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER OFF
GO

CREATE   VIEW [dbo].[Net_VWPedido]
AS
SELECT  	dbo.Pedido.CodVendedor,
		dbo.Pedido.CodCliente, dbo.PedidoDetalle.CodProducto, dbo.PedidoDetalle.Cantidad, 
                dbo.PedidoDetalle.CantBonif, ltrim(str(dbo.PedidoDetalle.PrecioVenta,20,2)) as PrecioVenta, ltrim(str(dbo.PedidoDetalle.PrecioLista,20,2)) as PrecioLista,  dbo.PedidoDetalle.Descuento, dbo.Cliente.Sucursal AS Sucursal,
		dbo.Pedido.exported,
          dbo.Pedido.CodDireccion,
          ( CASE WHEN dbo.Pedido.numeroOC = 'null' THEN '' ELSE ISNULL(dbo.Pedido.numeroOC, '') END) as numeroOC

FROM         	dbo.Pedido INNER JOIN dbo.PedidoDetalle ON dbo.Pedido.CodPedido = dbo.PedidoDetalle.CodPedido AND dbo.Pedido.UserID = dbo.PedidoDetalle.UserID
		INNER JOIN dbo.Cliente ON dbo.Pedido.CodCliente = dbo.Cliente.CodCliente 

	    LEFT JOIN _Net_PedidoApprovalState ON 
			_Net_PedidoApprovalState.UserID		= Pedido.UserID AND
			_Net_PedidoApprovalState.CodPedido 	= Pedido.CodPedido
		 
WHERE	(dbo.Pedido.status = 0) AND (dbo.Pedido.exported = 0) AND
	(_Net_PedidoApprovalState.ApprovalStateID IS NULL OR _Net_PedidoApprovalState.ApprovalStateID IN (2,4)) 



GO
/****** Object:  View [dbo].[Net_VWPedidoCli]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE  VIEW [dbo].[Net_VWPedidoCli]
AS
SELECT  	dbo.Pedido.CodVendedor,
		dbo.Pedido.CodCliente, dbo.PedidoDetalle.CodProducto, dbo.PedidoDetalle.Cantidad, 
                dbo.PedidoDetalle.CantBonif, ltrim(str(dbo.PedidoDetalle.PrecioVenta,20,2)) as PrecioVenta, ltrim(str(dbo.PedidoDetalle.PrecioLista,20,2)) as PrecioLista,  dbo.PedidoDetalle.Descuento, dbo.Cliente.Sucursal AS Sucursal,
		dbo.Pedido.exported,
          dbo.Pedido.CodDireccion,
          ( CASE WHEN dbo.Pedido.numeroOC = 'null' THEN '' ELSE ISNULL(dbo.Pedido.numeroOC, '') END) as numeroOC

FROM         	dbo.Pedido INNER JOIN dbo.PedidoDetalle ON dbo.Pedido.CodPedido = dbo.PedidoDetalle.CodPedido AND dbo.Pedido.UserID = dbo.PedidoDetalle.UserID
		INNER JOIN dbo.Cliente ON dbo.Pedido.CodCliente = dbo.Cliente.CodCliente 
	    LEFT JOIN _Net_PedidoApprovalState ON 
			_Net_PedidoApprovalState.UserID		= Pedido.UserID AND
			_Net_PedidoApprovalState.CodPedido 	= Pedido.CodPedido
		 
WHERE	(dbo.Pedido.status = 0) AND (dbo.Pedido.exported = 0) AND
	(_Net_PedidoApprovalState.ApprovalStateID IS NULL OR _Net_PedidoApprovalState.ApprovalStateID IN (2,4)) AND
 		EXISTS (SELECT 1 FROM dbo._Net_UserParameter WHERE dbo._Net_UserParameter.ParamName = 'Cliente'AND dbo._Net_UserParameter.UserID = dbo.Pedido.UserID)



GO
/****** Object:  View [dbo].[Net_VWPedidoLab]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE  VIEW [dbo].[Net_VWPedidoLab]
AS
SELECT    	dbo.Pedido.CodVendedor,
		dbo.Pedido.CodCliente, dbo.PedidoDetalle.CodProducto, dbo.PedidoDetalle.Cantidad, 
                dbo.PedidoDetalle.CantBonif, ltrim(str(dbo.PedidoDetalle.PrecioVenta,20,2)) as PrecioVenta, ltrim(str(dbo.PedidoDetalle.PrecioLista,20,2)) as PrecioLista,  isnull(dbo.PedidoDetalle.Descuento,0) as Descuento, dbo.Cliente.Sucursal AS Sucursal,
		dbo.Pedido.exported,
          dbo.Pedido.CodDireccion,
          ( CASE WHEN dbo.Pedido.numeroOC = 'null' THEN '' ELSE ISNULL(dbo.Pedido.numeroOC, '') END) as numeroOC

FROM         	dbo.Pedido INNER JOIN dbo.PedidoDetalle ON dbo.Pedido.CodPedido = dbo.PedidoDetalle.CodPedido AND dbo.Pedido.UserID = dbo.PedidoDetalle.UserID
		INNER JOIN dbo.Cliente ON dbo.Pedido.CodCliente = dbo.Cliente.CodCliente 
	    LEFT JOIN _Net_PedidoApprovalState ON 
			_Net_PedidoApprovalState.UserID		= Pedido.UserID AND
			_Net_PedidoApprovalState.CodPedido 	= Pedido.CodPedido
		 
WHERE	(dbo.Pedido.status = 0) AND (dbo.Pedido.exported = 0) AND
	(_Net_PedidoApprovalState.ApprovalStateID IS NULL OR _Net_PedidoApprovalState.ApprovalStateID IN (2,4)) AND

	EXISTS (SELECT 1 FROM dbo._Net_UserParameter WHERE dbo._Net_UserParameter.ParamName = 'Laboratorio'AND dbo._Net_UserParameter.UserID = dbo.Pedido.UserID)



GO
/****** Object:  View [dbo].[Net_VWPedidoPDA]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW  [dbo].[Net_VWPedidoPDA]
AS

SELECT      
            dbo.Pedido.CodVendedor,
            dbo.Pedido.CodCliente, 
            dbo.PedidoDetalle.CodProducto, 
            dbo.PedidoDetalle.Cantidad, 
        dbo.PedidoDetalle.CantBonif, 
            ltrim(str(dbo.PedidoDetalle.PrecioVenta,20,2)) as PrecioVenta, 
            ltrim(str(dbo.PedidoDetalle.PrecioLista,20,2)) as PrecioLista,  
            isnull(dbo.Pedido.descuento, 0.0) as DescuentoCabecera,
            dbo.Cliente.Sucursal AS Sucursal,
            dbo.Pedido.exported,
          dbo.Pedido.CodDireccion,
          ( CASE WHEN dbo.Pedido.numeroOC = 'null' THEN '' ELSE ISNULL(dbo.Pedido.numeroOC, '') END) as numeroOC
FROM              dbo.Pedido INNER JOIN dbo.PedidoDetalle ON dbo.Pedido.CodPedido = dbo.PedidoDetalle.CodPedido AND dbo.Pedido.UserID = dbo.PedidoDetalle.UserID
            INNER JOIN dbo.Cliente ON dbo.Pedido.CodCliente = dbo.Cliente.CodCliente 
            INNER JOIN _net_user ON
                  _net_user.userid = pedido.codInstalacion
          LEFT JOIN _Net_PedidoApprovalState ON 
                  _Net_PedidoApprovalState.UserID          = Pedido.UserID AND
                  _Net_PedidoApprovalState.CodPedido = Pedido.CodPedido
             
WHERE (dbo.Pedido.status = 0) AND (dbo.Pedido.exported = 0) AND
      (_Net_PedidoApprovalState.ApprovalStateID IS NULL OR _Net_PedidoApprovalState.ApprovalStateID IN (2,4)) AND
      --_net_user.codDevice = 2 AND 
	  _net_user.codDevice in (2,3) AND 
      EXISTS (SELECT 1 FROM dbo._Net_UserParameter WHERE dbo._Net_UserParameter.ParamName IN ('Vendedor', 'Supervisor','VendedorInst') AND dbo._Net_UserParameter.UserID = dbo.Pedido.UserID)


GO
/****** Object:  View [dbo].[Net_VWPedidoVen]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE   VIEW [dbo].[Net_VWPedidoVen]
AS
SELECT    	dbo.Pedido.CodVendedor,
		dbo.Pedido.CodCliente, dbo.PedidoDetalle.CodProducto, dbo.PedidoDetalle.Cantidad, 
                dbo.PedidoDetalle.CantBonif, ltrim(str(dbo.PedidoDetalle.PrecioVenta,20,2)) as PrecioVenta, ltrim(str(dbo.PedidoDetalle.PrecioLista,20,2)) as PrecioLista,  dbo.PedidoDetalle.Descuento, dbo.Cliente.Sucursal AS Sucursal,
		dbo.Pedido.exported,
	          dbo.Pedido.CodDireccion,
	          ( CASE WHEN dbo.Pedido.numeroOC = 'null' THEN '' ELSE ISNULL(dbo.Pedido.numeroOC, '') END) as numeroOC
FROM         	dbo.Pedido INNER JOIN dbo.PedidoDetalle ON dbo.Pedido.CodPedido = dbo.PedidoDetalle.CodPedido AND dbo.Pedido.UserID = dbo.PedidoDetalle.UserID
		INNER JOIN dbo.Cliente ON dbo.Pedido.CodCliente = dbo.Cliente.CodCliente 
		left JOIN _net_user ON
			_net_user.userid = pedido.codInstalacion
	    LEFT JOIN _Net_PedidoApprovalState ON 
			_Net_PedidoApprovalState.UserID		= Pedido.UserID AND
			_Net_PedidoApprovalState.CodPedido 	= Pedido.CodPedido
		 
WHERE	(dbo.Pedido.status = 0) AND (dbo.Pedido.exported = 0) AND
	(_Net_PedidoApprovalState.ApprovalStateID IS NULL OR _Net_PedidoApprovalState.ApprovalStateID IN (2,4)) AND
	EXISTS (SELECT 1 FROM dbo._Net_UserParameter WHERE dbo._Net_UserParameter.ParamName = 'Vendedor'AND dbo._Net_UserParameter.UserID = dbo.Pedido.UserID)
	AND (_net_user.userid IS NULL OR _net_user.userid IS NOT NULL AND _net_user.codDevice = 1)



GO
/****** Object:  Table [dbo].[Producto]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Producto](
	[CodProducto] [varchar](30) NOT NULL,
	[CodBar] [varchar](50) NULL,
	[Descripcion] [varchar](60) NULL,
	[CantMin] [int] NULL,
	[CodLab] [varchar](3) NULL,
	[CadenaFrio] [bit] NULL,
	[Psicotropico] [bit] NULL,
	[TasaIVA] [float] NULL,
	[Muestra] [bit] NULL,
	[ExentoGravado] [bit] NULL,
	[CodVendedor] [varchar](10) NULL,
	[CodPrincipioActivo] [varchar](3) NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
	[Grupo] [varchar](255) NULL,
 CONSTRAINT [PK_Producto] PRIMARY KEY CLUSTERED 
(
	[CodProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[_Net_DevolucionDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE VIEW [dbo].[_Net_DevolucionDetalle]
AS
SELECT     
	DD.codDevolucion
	,DD.codInstalacion
	,DD.codProducto
	,P.Descripcion AS descProducto
	,DD.codMotivo
	,DM.descripcion AS descMotivo
	,DD.cantidad
	,DD.fraccion

FROM         
	dbo.devolucionDetalle DD

INNER JOIN 
	Producto P ON P.CodProducto = DD.CodProducto

LEFT OUTER JOIN 
	 dbo.DevoMotivos DM
		ON DM.codMotivo = DD.codMotivo
		




GO
/****** Object:  Table [dbo].[User]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[User](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FirstName] [varchar](150) NULL,
	[LastName] [varchar](150) NULL,
	[Mail] [varchar](150) NULL,
	[RefreshToken] [varchar](250) NULL,
	[CreateDate] [datetime] NULL,
	[LastMod] [datetime] NULL,
	[Password] [varbinary](max) NULL,
	[RolId] [int] NULL,
	[PassBlanked] [bit] NULL,
	[Avatar] [text] NULL,
	[codLab] [varchar](3) NULL,
	[codInstalacion] [int] NULL,
	[IsActive] [bit] NULL,
	[grupoLab] [varchar](3) NULL,
	[codVendedor] [varchar](10) NULL,
	[bonificacionesLibres] [bit] NOT NULL,
	[codCliente] [varchar](20) NULL,
	[cedula] [varchar](50) NULL,
 CONSTRAINT [PK_Usr] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  View [dbo].[_Net_UserNetOrderOnline]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE VIEW [dbo].[_Net_UserNetOrderOnline]
AS
SELECT   Id,FirstName, LastName, Mail, Password, codInstalacion, codLab,CodVendedor,GrupoLab, IsActive
FROM     [User]
WHERE   IsActive = 1
GO
/****** Object:  Table [dbo].[_Net_WebUserScope]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_WebUserScope](
	[WebUserID] [int] NOT NULL,
	[UserID] [int] NOT NULL
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[Net_VendedoresView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[Net_VendedoresView]
AS

SELECT 
	[V].[CodVendedor] AS [sellerCode],
	[V].[Nombre] AS [name],
	[V].[CodLab] AS [labCode],
	[V].[dates] AS [dischargeDate],
	[V].[status],
	[U].[UserID] AS [userID],
	[U].[Name] AS [username],
	[U].[CodDevice] AS [deviceCode],
	[U].[CodType] AS [userTypeCode],
	[U].[active] AS [userActive],
	[U].[dataSourceID] AS [userDataSourceID],
	CAST([WUS].[WebUserID] AS VARCHAR) AS [webUserID]
FROM
	[DBO].[Vendedor] [V]
	INNER JOIN [_Net_UserParameter] [np] on [np].ParamValue = [V].CodVendedor  COLLATE DATABASE_DEFAULT AND [np].ParamName = 'vendedor' COLLATE DATABASE_DEFAULT AND [np].[status] = 0
	INNER JOIN [_Net_User] [U] ON U.UserID = [np].UserID
	INNER JOIN [_Net_WebUserScope] [WUS] ON [WUS].[UserID] = [U].[UserID]

WHERE [V].[status] = 0

/************/
GO
/****** Object:  Table [dbo].[DESCUENTO_LINEA_AUDIT]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DESCUENTO_LINEA_AUDIT](
	[INSTALACIONCODE] [int] NOT NULL,
	[PEDIDOCODE] [int] NOT NULL,
	[PRODUCTOCODE] [nvarchar](30) NOT NULL,
	[TIPO_DESCUENTO] [nvarchar](10) NOT NULL,
	[DESCUENTO_PORCENTAJE] [float] NOT NULL,
	[MONTO_ORIGINAL] [float] NOT NULL,
	[MONTO_DESCUENTO] [float] NOT NULL,
	[EXCLUSIVO] [bit] NOT NULL,
	[STATUS] [bit] NULL,
	[DATES] [datetime] NULL,
	[STAMP] [timestamp] NULL,
 CONSTRAINT [PK_DESCUENTO_LINEA_AUDIT] PRIMARY KEY CLUSTERED 
(
	[INSTALACIONCODE] ASC,
	[PEDIDOCODE] ASC,
	[PRODUCTOCODE] ASC,
	[TIPO_DESCUENTO] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[_NET_DESCUENTO_LINEA_AUDIT]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[_NET_DESCUENTO_LINEA_AUDIT]
 AS 
SELECT
	PedidoCode,P.Descripcion as PDESC,Monto_Original,Monto_Descuento,
	CASE (Tipo_Descuento)
		WHEN 'CB' THEN 'Combo'
		WHEN 'CP' THEN 'Cliente - Producto'
		WHEN 'P' THEN 'Producto'
		WHEN 'LA' THEN 'Laboratorio'
	END Tipo_Descuento
FROM
	Descuento_Linea_Audit DLA

INNER JOIN
	Producto P ON P.CodProducto = DLA.productocode

GO
/****** Object:  View [dbo].[_Net_UserToCOntrol]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[_Net_UserToCOntrol] 
AS

  
	SELECT * FROM _net_user 
	WHERE 
		status=0 AND(
		CodType = 3 OR (codType=2 AND codDevice=3 AND EXISTS(SELECT userid FROM _net_userparameter where userid = _net_user.userid AND paramname='BonifMod' and paramValue='1'))
   
	)
GO
/****** Object:  Table [dbo].[_Net_ApprovalState]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_ApprovalState](
	[ID] [int] IDENTITY(1,1) NOT NULL,
	[Description] [varchar](50) NULL,
 CONSTRAINT [PK__Net_ApprovalState] PRIMARY KEY CLUSTERED 
(
	[ID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[_Net_Pedido]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE VIEW [dbo].[_Net_Pedido]
AS
SELECT     
	 P.UserID
	,P.CodPedido
	,P.Dates
	,(SELECT [name] FROM _Net_User WHERE userid = p.UserID) AS UserName
	,(SELECT Nombre FROM Cliente where CodCLiente = p.CodCliente) AS ClienteName
	,(SELECT Nombre FROM Vendedor where CodVendedor = p.CodVendedor) AS VendedorName
	,ISNULL(NP.ApprovalStateID, 4) AS ApprovalStateID
	,(SELECT NAS.[description] 
	  FROM 
		_Net_ApprovalState NAS 
	  WHERE 
		[ID] = ISNULL(ApprovalStateID,4)
	) AS ApprovalStateDescription
	,ISNULL(SUM(PD.Cantidad * PD.PrecioLista), 0) as Total

FROM         
	Pedido P

LEFT OUTER JOIN 
	_Net_PedidoApprovalState NP ON NP.UserID = P.UserID AND NP.CodPedido = P.CodPedido 
LEFT OUTER JOIN 
	PedidoDetalle PD ON PD.UserID = P.UserID AND PD.CodPedido = P.CodPedido

WHERE
	 p.dates  > str(year(getdate()),4) + '0101'
GROUP BY
	P.UserID
	,P.CodPedido
	,P.Dates
	,P.CodCliente
	,P.CodVendedor
	,ApprovalStateID
GO
/****** Object:  Table [dbo].[PedidoDetalleEstado]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PedidoDetalleEstado](
	[UserID] [int] NOT NULL,
	[codPedido] [int] NOT NULL,
	[codProducto] [varchar](20) NOT NULL,
	[estado] [varchar](5) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_PedidoDetalleEstado] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC,
	[codPedido] ASC,
	[codProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  View [dbo].[_Net_PedidoDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE VIEW  [dbo].[_Net_PedidoDetalle]
AS
SELECT     
	PD.UserID
	,PD.CodPedido
	,PD.CodProducto
	,P.Descripcion AS DescProducto
	,PD.Cantidad
	,PD.CantBonif
	,PD.PrecioLista
	,PD.PrecioVenta
	,PD.Descuento
	,PD.status
	,PDE.estado

FROM         
	PedidoDetalle PD

INNER JOIN 
	Producto P ON P.CodProducto = PD.CodProducto

LEFT OUTER JOIN 
	PedidoDetalleEstado PDE
		ON PDE.UserID = PD.UserID
		AND PDE.CodPedido = PD.CodPedido
		AND PDE.CodProducto = PD.CodProducto
GO
/****** Object:  View [dbo].[Net_VWPedidoINST]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE VIEW  [dbo].[Net_VWPedidoINST]
AS
SELECT      
            dbo.Pedido.CodVendedor,
            dbo.Pedido.CodCliente, 
            dbo.PedidoDetalle.CodProducto, 
            dbo.PedidoDetalle.Cantidad, 
        dbo.PedidoDetalle.CantBonif, 
            ltrim(str(dbo.PedidoDetalle.PrecioVenta,20,2)) as PrecioVenta, 
            ltrim(str(dbo.PedidoDetalle.PrecioLista,20,2)) as PrecioLista,  
            isnull(dbo.Pedido.descuento, 0.0) as DescuentoCabecera,
            dbo.Cliente.Sucursal AS Sucursal,
            dbo.Pedido.exported,
          dbo.Pedido.CodDireccion,
          ( CASE WHEN dbo.Pedido.numeroOC = 'null' THEN '' ELSE ISNULL(dbo.Pedido.numeroOC, '') END) as numeroOC
FROM              dbo.Pedido INNER JOIN dbo.PedidoDetalle ON dbo.Pedido.CodPedido = dbo.PedidoDetalle.CodPedido AND dbo.Pedido.UserID = dbo.PedidoDetalle.UserID
            INNER JOIN dbo.Cliente ON dbo.Pedido.CodCliente = dbo.Cliente.CodCliente 
            INNER JOIN _net_user ON
                  _net_user.userid = pedido.codInstalacion
          LEFT JOIN _Net_PedidoApprovalState ON 
                  _Net_PedidoApprovalState.UserID          = Pedido.UserID AND
                  _Net_PedidoApprovalState.CodPedido = Pedido.CodPedido
             
WHERE (dbo.Pedido.status = 0) AND (dbo.Pedido.exported = 0) AND
      (_Net_PedidoApprovalState.ApprovalStateID IS NULL OR _Net_PedidoApprovalState.ApprovalStateID IN (2,4)) AND
      _net_user.codDevice IN (2,3) AND 
      EXISTS (SELECT 1 FROM dbo._Net_UserParameter WHERE dbo._Net_UserParameter.ParamName IN ('VendedorInst') AND dbo._Net_UserParameter.UserID = dbo.Pedido.UserID)

GO
/****** Object:  View [dbo].[_Net_ClientPack]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE  VIEW [dbo].[_Net_ClientPack]
AS
SELECT     *
FROM         [NetOrderCAMaster].dbo._Net_ClientPack


GO
/****** Object:  Table [dbo].[_inExcelFiles]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_inExcelFiles](
	[fileId] [int] IDENTITY(1,1) NOT NULL,
	[fileName] [varchar](500) NULL,
	[date] [datetime] NULL,
	[addressfrom] [varchar](1000) NULL,
	[Path] [varchar](500) NULL,
	[procesado] [int] NULL,
	[error] [varchar](max) NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_inExcelFilesDetails]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_inExcelFilesDetails](
	[fileId] [int] NULL,
	[rowNumber] [int] NULL,
	[cliente] [varchar](500) NULL,
	[Fecha] [varchar](500) NULL,
	[CódigoClienteLeterago] [varchar](500) NULL,
	[CódigoDeBarra] [varchar](500) NULL,
	[DescripciónDeProducto] [varchar](500) NULL,
	[LoteDelProducto] [varchar](500) NULL,
	[FechaVencimiento] [varchar](500) NULL,
	[Unidades] [varchar](500) NULL,
	[Domicilio] [varchar](500) NULL,
	[Observaciones] [varchar](500) NULL,
	[VendidoPorLeterago] [varchar](500) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_inMails]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_inMails](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[uuid] [varchar](100) NULL,
	[date] [datetime] NULL,
	[subject] [varchar](500) NULL,
	[addressfrom] [varchar](1000) NULL,
	[addressTo] [varchar](1000) NULL,
	[body] [varchar](max) NULL,
	[attachment] [image] NULL,
	[procesado] [int] NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_LaboratorioCodInstalacion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_LaboratorioCodInstalacion](
	[codLab] [varchar](3) NOT NULL,
	[codInstalacion] [int] NULL,
	[Laboratorio] [varchar](150) NULL,
 CONSTRAINT [PK___Laborat__95C7C42B80EA4FBC] PRIMARY KEY CLUSTERED 
(
	[codLab] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_CascadedeletionKey]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_CascadedeletionKey](
	[tableName] [varchar](50) NOT NULL,
	[deletionKey] [varchar](250) NOT NULL,
	[status] [char](1) NOT NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK__Net_CascadedeletionKey] PRIMARY KEY CLUSTERED 
(
	[tableName] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_ClientApplication]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_ClientApplication](
	[CodFile] [int] IDENTITY(1,1) NOT NULL,
	[CodDevice] [int] NULL,
	[FileName] [varchar](50) NULL,
	[FileVersion] [varchar](50) NULL,
	[File] [image] NULL,
	[dates] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_NET_ClientAplication] PRIMARY KEY CLUSTERED 
(
	[CodFile] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_ClientApplicationVersion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_ClientApplicationVersion](
	[code] [int] IDENTITY(1,1) NOT NULL,
	[version] [varchar](50) NOT NULL,
	[fileName] [varchar](50) NOT NULL,
	[includeDate] [datetime] NOT NULL,
	[expirationDate] [datetime] NOT NULL,
	[obligatory] [bit] NULL,
	[status] [char](1) NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK__Net_ClientApplicationVersion] PRIMARY KEY CLUSTERED 
(
	[code] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_ClientDevice]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_ClientDevice](
	[CodDevice] [int] NOT NULL,
	[Description] [varchar](20) NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_NET_ClientDevice] PRIMARY KEY CLUSTERED 
(
	[CodDevice] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_ClientPack_NoAplica]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_ClientPack_NoAplica](
	[CodClientPack] [int] IDENTITY(1,1) NOT NULL,
	[UserID] [int] NULL,
	[FileID] [varchar](15) NULL,
	[File] [image] NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
 CONSTRAINT [PK__Net_ClientPack] PRIMARY KEY CLUSTERED 
(
	[CodClientPack] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_GenerateDefinition]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_GenerateDefinition](
	[CodTable] [int] NOT NULL,
	[Procedure] [varchar](50) NULL,
	[TableName] [varchar](50) NULL,
	[dates] [datetime] NULL,
	[status] [bit] NULL,
 CONSTRAINT [PK__Net_GenerateDefinition] PRIMARY KEY CLUSTERED 
(
	[CodTable] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_Images]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_Images](
	[CodFile] [int] IDENTITY(1,1) NOT NULL,
	[CodDevice] [int] NULL,
	[FileName] [varchar](50) NOT NULL,
	[FileVersion] [varchar](50) NULL,
	[File] [image] NULL,
	[dates] [datetime] NULL,
	[status] [bit] NULL,
	[Duracion] [int] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK__Net_Images] PRIMARY KEY CLUSTERED 
(
	[CodFile] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_InboxProcess]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_InboxProcess](
	[order] [int] NOT NULL,
	[tableName] [varchar](100) NOT NULL,
	[spToSelect] [varchar](50) NOT NULL,
	[spToSave] [varchar](100) NOT NULL,
	[spToSetProcessed] [varchar](100) NOT NULL,
	[status] [char](1) NOT NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK__Net_InboxProcess] PRIMARY KEY CLUSTERED 
(
	[order] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_SACDefinition]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_SACDefinition](
	[CodTable] [int] NOT NULL,
	[TableName] [varchar](30) NULL,
	[FilePath] [varchar](250) NULL,
	[ExportView] [varchar](30) NULL,
	[dates] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
	[RAWstoredToExecute] [varchar](50) NULL,
 CONSTRAINT [PK_NET_ImportHeader] PRIMARY KEY CLUSTERED 
(
	[CodTable] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_User_NoAplica]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_User_NoAplica](
	[UserID] [int] IDENTITY(1,1) NOT NULL,
	[Name] [varchar](30) NULL,
	[CodDevice] [int] NULL,
	[CodType] [int] NULL,
	[KeyCode] [varchar](100) NULL,
	[HDID] [varchar](100) NULL,
	[LastStamp] [binary](8) NULL,
	[active] [bit] NOT NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
	[dataSourceID] [int] NULL,
 CONSTRAINT [PK_NET_Users] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_UserParameter_XX]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_UserParameter_XX](
	[UserID] [int] NOT NULL,
	[ParamName] [varchar](15) NOT NULL,
	[ParamValue] [varchar](100) NULL,
	[dates] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Net_UserParameters] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC,
	[ParamName] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_UserType]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_UserType](
	[CodType] [int] NOT NULL,
	[Description] [varchar](20) NULL,
	[dates] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Net_UserType] PRIMARY KEY CLUSTERED 
(
	[CodType] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_Net_WebUser]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_Net_WebUser](
	[ID] [int] IDENTITY(1,1) NOT NULL,
	[IsAdmin] [bit] NULL,
	[FullName] [nvarchar](255) NULL,
	[Email] [nvarchar](255) NULL,
	[Pass] [nvarchar](255) NULL,
	[isDevoAdmin] [bit] NULL,
	[canSendMail] [bit] NULL,
	[showReports] [bit] NULL,
	[canApproveOrders] [bit] NOT NULL,
	[canRecCobranzas] [bit] NULL,
	[canManageNetOrderOnlineUsers] [bit] NULL,
	[CodLab] [varchar](3) NULL,
	[GrupoLab] [varchar](3) NULL,
 CONSTRAINT [PK___Net_WebUser__25918339] PRIMARY KEY CLUSTERED 
(
	[ID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[_ProductoLoteDevoVentas]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[_ProductoLoteDevoVentas](
	[CodProducto] [varchar](30) NOT NULL,
	[Lote] [varchar](30) NOT NULL,
	[FechaVencimiento] [datetime] NULL,
	[status] [bit] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Canal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Canal](
	[CodCanal] [varchar](3) NOT NULL,
	[Descripcion] [varchar](50) NULL,
	[ModiPrecio] [bit] NULL,
	[ModiCantBonif] [bit] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
	[dates] [datetime] NULL,
	[Precio] [varchar](255) NULL,
	[Descuento] [varchar](255) NULL,
	[Bonificacion] [varchar](255) NULL,
 CONSTRAINT [PK_Canal] PRIMARY KEY CLUSTERED 
(
	[CodCanal] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ClienteEstado]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ClienteEstado](
	[pedi_codi] [char](5) NOT NULL,
	[pedi_nume] [int] NOT NULL,
	[pedi_sucur] [smallint] NOT NULL,
	[FechaPedido] [varchar](10) NULL,
	[Fecha_auto] [varchar](10) NULL,
	[cliente] [varchar](10) NOT NULL,
	[nombre] [varchar](30) NOT NULL,
	[esta] [char](1) NULL,
	[estado] [varchar](19) NOT NULL,
	[factu_codi] [char](5) NULL,
	[factu_nume] [int] NOT NULL,
	[factu_sucur] [smallint] NULL,
	[Fecha_factura] [varchar](10) NULL,
	[FechaEntregaFactura] [varchar](10) NULL,
	[vendedor] [varchar](20) NULL,
	[dates] [datetime] NULL,
 CONSTRAINT [pk_ClienteEstado] PRIMARY KEY CLUSTERED 
(
	[pedi_codi] ASC,
	[pedi_nume] ASC,
	[pedi_sucur] ASC,
	[factu_nume] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[clienteHabilitacion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[clienteHabilitacion](
	[CodCliente] [varchar](10) NOT NULL,
	[nroRegistro] [varchar](30) NULL,
	[tipoRegistro] [varchar](30) NULL,
	[fechaVencimiento] [datetime] NULL,
	[fechaExtensionVencimiento] [datetime] NULL,
	[nivelDeHabilitacion] [int] NULL,
	[STATUS] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[CodCliente] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[clienteLote]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[clienteLote](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[codProducto] [varchar](30) NOT NULL,
	[codCliente] [varchar](50) NULL,
	[descripcion] [varchar](200) NULL,
	[lote] [varchar](30) NOT NULL,
	[cantidad] [int] NOT NULL,
	[fechaVencimientoLote] [datetime] NOT NULL,
	[activo] [bit] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_clienteLote] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ClienteVendedor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ClienteVendedor](
	[CodCliente] [varchar](10) NOT NULL,
	[CodVendedor] [varchar](10) NOT NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_ClienteVendedor] PRIMARY KEY CLUSTERED 
(
	[CodCliente] ASC,
	[CodVendedor] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Configuracion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Configuracion](
	[ColorFont] [varchar](7) NULL,
	[ColorBkgnd] [varchar](7) NULL,
	[BonificarPsico] [bit] NULL,
	[OcultarColMuestra] [bit] NULL,
	[Logotipo] [image] NULL,
	[ImagendeFondo] [image] NULL,
	[stamp] [timestamp] NULL,
	[Status] [bit] NULL,
	[LogoFile] [varchar](50) NULL,
	[BkgndFile] [varchar](50) NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Configuracion_OLD]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Configuracion_OLD](
	[ColorFont] [varchar](7) NULL,
	[ColorBkgnd] [varchar](7) NULL,
	[BonificarPsico] [bit] NULL,
	[OcultarColMuestra] [bit] NULL,
	[Logotipo] [image] NULL,
	[ImagendeFondo] [image] NULL,
	[stamp] [timestamp] NULL,
	[Status] [bit] NULL,
	[LogoFile] [varchar](50) NULL,
	[BkgndFile] [varchar](50) NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Conjuntos]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Conjuntos](
	[CodConjunto] [nvarchar](20) NULL,
	[Descripcion] [nvarchar](80) NULL,
	[GruPrecio] [nvarchar](40) NULL,
	[GruDescuento] [nvarchar](40) NULL,
	[GruBonificacion] [nvarchar](40) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ConjuntosVendedores]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ConjuntosVendedores](
	[CodConjunto] [nvarchar](20) NULL,
	[Descripcion] [nvarchar](80) NULL,
	[TipoOperacion] [int] NULL,
	[TipoOperacionDesc] [nvarchar](80) NULL,
	[EmplCod] [nvarchar](40) NULL,
	[EmplNombre] [nvarchar](40) NULL,
	[SoloLectura] [nvarchar](2) NULL,
	[PredMovilidad] [nvarchar](2) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[dependiente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[dependiente](
	[codDependiente] [int] NOT NULL,
	[codCliente] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[name] [varchar](50) NOT NULL,
	[lastname] [varchar](50) NOT NULL,
	[status] [bit] NOT NULL,
	[exported] [tinyint] NOT NULL,
	[stamp] [timestamp] NOT NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[dependiente_signature]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[dependiente_signature](
	[relationCod] [int] NOT NULL,
	[codDependiente] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[order] [int] NOT NULL,
	[signature] [varchar](8000) NULL,
	[type] [int] NULL,
	[status] [bit] NULL,
	[bmp] [image] NULL,
	[stamp] [timestamp] NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Descuento_Canal_Producto]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Descuento_Canal_Producto](
	[CodCanal] [varchar](3) NOT NULL,
	[productoCode] [varchar](30) NOT NULL,
	[uni_desde] [int] NOT NULL,
	[uni_hasta] [int] NOT NULL,
	[descuento] [float] NOT NULL,
	[STATUS] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DESCUENTO_CLIENTE_PRODUCTO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DESCUENTO_CLIENTE_PRODUCTO](
	[CLIENTEID] [nvarchar](30) NOT NULL,
	[PRODUCTOCODE] [nvarchar](30) NOT NULL,
	[DESCUENTO] [float] NOT NULL,
	[UNI_DESDE] [int] NOT NULL,
	[UNI_HASTA] [int] NOT NULL,
	[APLICA_OTROS] [bit] NOT NULL,
	[APLICA_BONIF] [int] NOT NULL,
	[STATUS] [bit] NOT NULL,
	[STAMP] [timestamp] NOT NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DESCUENTO_COMBO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DESCUENTO_COMBO](
	[ID] [int] NOT NULL,
	[IMP_MINIMO] [float] NOT NULL,
	[PRODUCTOCODE] [nvarchar](30) NOT NULL,
	[DESCUENTO] [float] NOT NULL,
	[UNI_DESDE] [int] NOT NULL,
	[UNI_HASTA] [int] NOT NULL,
	[COMBO_ID] [int] NOT NULL,
	[STATUS] [bit] NOT NULL,
	[STAMP] [timestamp] NOT NULL,
 CONSTRAINT [PK__DESCUENTO_COMBO__133DC8D4] PRIMARY KEY CLUSTERED 
(
	[ID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DESCUENTO_LABORATORIO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DESCUENTO_LABORATORIO](
	[ID] [int] NOT NULL,
	[CODLAB] [nvarchar](3) NOT NULL,
	[DESCUENTO] [float] NOT NULL,
	[IMP_MINIMO] [float] NOT NULL,
	[IMP_MAXIMO] [float] NOT NULL,
	[APLICA_BONIFICACION] [int] NOT NULL,
	[APLICA_DESCUENTOS] [int] NOT NULL,
	[STATUS] [bit] NOT NULL,
	[STAMP] [timestamp] NOT NULL,
 CONSTRAINT [PK__DESCUENTO_LABORA__1431ED0D] PRIMARY KEY CLUSTERED 
(
	[ID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DESCUENTO_PRODUCTO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DESCUENTO_PRODUCTO](
	[ID] [int] NOT NULL,
	[DESCUENTO] [float] NOT NULL,
	[UNI_DESDE] [int] NOT NULL,
	[UNI_HASTA] [int] NOT NULL,
	[PRODUCTOCODE] [nvarchar](30) NOT NULL,
	[STATUS] [bit] NOT NULL,
	[STAMP] [timestamp] NOT NULL,
 CONSTRAINT [PK__DESCUENTO_PRODUC__15261146] PRIMARY KEY CLUSTERED 
(
	[ID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DescuentoCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DescuentoCanal](
	[codCanal] [varchar](3) NOT NULL,
	[descuento] [float] NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_DescuentoCanal] PRIMARY KEY CLUSTERED 
(
	[codCanal] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[destinatarioMail]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[destinatarioMail](
	[codvendedor] [varchar](10) NOT NULL,
	[idMail] [numeric](18, 0) NOT NULL,
 CONSTRAINT [PK__destinatarioMail__015422C3] PRIMARY KEY CLUSTERED 
(
	[codvendedor] ASC,
	[idMail] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DevolucionLogistica]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DevolucionLogistica](
	[codDevolucionLogistica] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[fecha] [datetime] NOT NULL,
	[exported] [bit] NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_DevolucionLogistica] PRIMARY KEY CLUSTERED 
(
	[codDevolucionLogistica] ASC,
	[codInstalacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DevolucionLogisticaAudit]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DevolucionLogisticaAudit](
	[codDevolucionLogistica] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[codProducto] [varchar](30) NOT NULL,
	[orden] [int] NULL,
	[lote] [varchar](30) NULL,
	[operacion] [nvarchar](30) NULL,
	[origen] [nvarchar](50) NULL,
	[fecha] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_DevolucionLogisticaAudit] PRIMARY KEY CLUSTERED 
(
	[codDevolucionLogistica] ASC,
	[codInstalacion] ASC,
	[codProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[DevolucionLogisticaDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[DevolucionLogisticaDetalle](
	[codDevolucionLogistica] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[codProducto] [varchar](30) NOT NULL,
	[cantidad] [int] NOT NULL,
	[lote] [varchar](30) NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_DevolucionLogisticaDetalle] PRIMARY KEY CLUSTERED 
(
	[codDevolucionLogistica] ASC,
	[codInstalacion] ASC,
	[codProducto] ASC,
	[lote] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[devoVentas]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[devoVentas](
	[codCliente] [varchar](10) NULL,
	[Descripcion] [varchar](100) NULL,
	[codProducto] [varchar](30) NULL,
	[lote] [varchar](20) NULL,
	[vencimientoLote] [datetime] NULL,
	[Cantidad] [decimal](18, 2) NULL,
	[CantRestante] [decimal](18, 2) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[documentosEntregados]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[documentosEntregados](
	[codEntrega] [int] NOT NULL,
	[codInstalacion] [varchar](5) NOT NULL,
	[codCliente] [varchar](10) NOT NULL,
	[fecha] [datetime] NOT NULL,
	[status] [char](1) NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_documentosEntregados] PRIMARY KEY CLUSTERED 
(
	[codEntrega] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[documentosEntregadosDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[documentosEntregadosDetalle](
	[codEntrega] [int] IDENTITY(1,1) NOT NULL,
	[codInstalacion] [varchar](5) NOT NULL,
	[codCliente] [varchar](10) NOT NULL,
	[compro_tipo] [varchar](1) NOT NULL,
	[numero_compro] [varchar](20) NOT NULL,
	[status] [char](1) NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_documentosEntregadosDetalle] PRIMARY KEY CLUSTERED 
(
	[codEntrega] ASC,
	[codCliente] ASC,
	[compro_tipo] ASC,
	[numero_compro] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[EnvioMail]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[EnvioMail](
	[CodEnvio] [int] NOT NULL,
	[CodPedido] [int] NULL,
	[CodRecibo] [int] NULL,
	[CodDevolucion] [int] NULL,
	[CodInstalacion] [int] NOT NULL,
	[UserID] [int] NOT NULL,
	[Mail] [varchar](50) NOT NULL,
	[cc] [varchar](8000) NULL,
	[Enviado] [tinyint] NOT NULL,
	[isDefault] [tinyint] NOT NULL,
	[exported] [tinyint] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_EnvioMail] PRIMARY KEY CLUSTERED 
(
	[CodEnvio] ASC,
	[CodInstalacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[geodata]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[geodata](
	[codinstalacion] [int] NOT NULL,
	[entityType] [int] NOT NULL,
	[entityCode] [varchar](100) NOT NULL,
	[geox] [float] NULL,
	[geoy] [float] NULL,
	[presition] [float] NULL,
	[dates] [datetime] NULL,
	[status] [bit] NULL,
	[fullData] [varchar](8000) NULL,
	[exported] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[codinstalacion] ASC,
	[entityType] ASC,
	[entityCode] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[GrupoLaboratorio]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[GrupoLaboratorio](
	[CodGrupo] [varchar](3) NOT NULL,
	[CodLab] [varchar](3) NOT NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_GrupoLaboratorio] PRIMARY KEY CLUSTERED 
(
	[CodGrupo] ASC,
	[CodLab] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Inventario]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Inventario](
	[codInventario] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[codCliente] [varchar](10) NOT NULL,
	[dates] [datetime] NOT NULL,
	[status] [bit] NOT NULL,
	[exported] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_Inventario] PRIMARY KEY CLUSTERED 
(
	[codInventario] ASC,
	[codInstalacion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Laboratorio]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Laboratorio](
	[CodLab] [varchar](3) NOT NULL,
	[Descripcion] [varchar](30) NULL,
	[Orden] [int] NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Laboratorio] PRIMARY KEY CLUSTERED 
(
	[CodLab] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[lanzamiento]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[lanzamiento](
	[codigo] [int] NOT NULL,
	[codProducto] [varchar](50) NOT NULL,
	[dates] [datetime] NOT NULL,
	[warningDuracionDias] [int] NOT NULL,
	[warningDesdeDias] [int] NOT NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[codigo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ListaPrecios]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ListaPrecios](
	[CodCanal] [varchar](3) NOT NULL,
	[CodProducto] [varchar](30) NOT NULL,
	[Precio] [float] NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_ListaPrecio] PRIMARY KEY CLUSTERED 
(
	[CodCanal] ASC,
	[CodProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[log]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[log](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[startDate] [datetime] NULL,
	[endDate] [datetime] NULL,
	[url] [varchar](50) NULL,
	[reqBody] [varchar](max) NULL,
	[resBody] [varchar](max) NULL,
	[token] [varchar](max) NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[LoteProdmig]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[LoteProdmig](
	[codCliente] [varchar](10) NULL,
	[Descripcion] [varchar](100) NULL,
	[codProducto] [varchar](30) NULL,
	[lote] [varchar](20) NULL,
	[vencimientoLote] [datetime] NULL,
	[Cantidad] [decimal](18, 2) NULL,
	[CantRestante] [decimal](18, 2) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[MapeoCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[MapeoCanal](
	[CodCanal] [varchar](3) NOT NULL,
	[CodLab] [varchar](3) NOT NULL,
	[CodCliente] [varchar](10) NOT NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
	[dates] [datetime] NULL,
 CONSTRAINT [PK_MapeoCanal] PRIMARY KEY CLUSTERED 
(
	[CodCanal] ASC,
	[CodLab] ASC,
	[CodCliente] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[mensajeMail]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[mensajeMail](
	[id] [numeric](18, 0) IDENTITY(1,1) NOT NULL,
	[subject] [varchar](100) NOT NULL,
	[messageBody] [varchar](4000) NOT NULL,
	[fecha] [datetime] NOT NULL,
	[remitente] [varchar](200) NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK__mensajeMail__5911273F] PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[oldmastergeneraded]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[oldmastergeneraded](
	[GenCode] [int] IDENTITY(1,1) NOT NULL,
	[UserID] [int] NULL,
	[PackName] [varchar](20) NULL,
	[Pack] [image] NULL,
	[Length] [int] NULL,
	[sent] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[OrdenDeDevolucion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[OrdenDeDevolucion](
	[codOrdenDevolucion] [int] NOT NULL,
	[sucursal] [varchar](3) NULL,
	[codCliente] [varchar](10) NOT NULL,
	[fecha] [datetime] NULL,
	[status] [bit] NULL,
	[exported] [bit] NOT NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_OrdenDeDevolucion] PRIMARY KEY CLUSTERED 
(
	[codOrdenDevolucion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[OrdenDeDevolucionDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[OrdenDeDevolucionDetalle](
	[codOrdenDevolucion] [int] NOT NULL,
	[codProducto] [varchar](30) NOT NULL,
	[codMotivo] [varchar](6) NULL,
	[cantidad] [int] NOT NULL,
	[lote] [varchar](20) NULL,
	[status] [bit] NOT NULL,
	[exported] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_OrdenDeDevolucionDetalle] PRIMARY KEY CLUSTERED 
(
	[codOrdenDevolucion] ASC,
	[codProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PdfBoletas]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PdfBoletas](
	[CodBoleta] [int] IDENTITY(1,1) NOT NULL,
	[CodCliente] [varchar](50) NOT NULL,
	[ContentString] [varchar](max) NOT NULL,
	[Order] [int] NOT NULL,
	[Tipo] [int] NOT NULL,
 CONSTRAINT [PK_PdfBoletas] PRIMARY KEY CLUSTERED 
(
	[CodBoleta] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[pedidoExportLog]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[pedidoExportLog](
	[code] [int] IDENTITY(1,1) NOT NULL,
	[codPedido] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[exportDate] [datetime] NOT NULL,
	[success] [bit] NOT NULL,
	[comments] [varchar](500) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PedidoOnline]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PedidoOnline](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[CodCliente] [varchar](10) NULL,
	[DescCliente] [varchar](300) NULL,
	[CodDireccion] [varchar](10) NULL,
	[DescDireccion] [varchar](300) NULL,
	[CodUsuario] [int] NULL,
	[Bruto] [decimal](18, 2) NULL,
	[Desc] [decimal](18, 2) NULL,
	[Bonif] [int] NULL,
	[Neto] [decimal](18, 2) NULL,
	[Iva] [decimal](18, 2) NULL,
	[CreateDate] [datetime] NULL,
	[CodInstalacion] [int] NULL,
	[Signature] [text] NULL,
	[codVendedor] [varchar](20) NULL,
	[numeroOC] [varchar](25) NULL,
 CONSTRAINT [PK_PedidoOnline] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PedidoOnlineDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PedidoOnlineDetalle](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[PedidoOnlineId] [int] NULL,
	[CodProducto] [varchar](100) NULL,
	[Precio] [varchar](100) NULL,
	[Descripcion] [varchar](300) NULL,
	[CodLab] [varchar](100) NULL,
	[Units] [int] NULL,
	[Bonif] [int] NULL,
	[TasaIva] [int] NULL,
	[BonifReq1] [varchar](10) NULL,
	[BonifReq2] [varchar](10) NULL,
	[BonifReq3] [varchar](10) NULL,
	[BonifReq4] [varchar](10) NULL,
	[BonifReq5] [varchar](10) NULL,
	[BonifReq6] [varchar](10) NULL,
	[BonifReq7] [varchar](10) NULL,
	[BonifReq8] [varchar](10) NULL,
	[Desc] [decimal](18, 2) NULL,
 CONSTRAINT [PK_PedidoOnlineDetalle] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PM_Carga]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PM_Carga](
	[UserID] [int] NOT NULL,
	[CodCarga] [int] NOT NULL,
	[CodInstalacion] [int] NOT NULL,
	[CodCliente] [varchar](50) NULL,
	[CodVendedor] [varchar](10) NULL,
	[TotalCarga] [float] NULL,
	[Fecha] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
	[exported] [bit] NULL,
 CONSTRAINT [PK_PM_Carga_1] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC,
	[CodCarga] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PM_CargaDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PM_CargaDetalle](
	[UserID] [int] NOT NULL,
	[CodCarga] [int] NOT NULL,
	[CodInstalacion] [int] NOT NULL,
	[CodProducto] [varchar](50) NOT NULL,
	[CodComponente] [int] NOT NULL,
	[Cantidad] [int] NULL,
	[Precio] [float] NULL,
	[Fecha] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_PM_CargaDetalle_1] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC,
	[CodCarga] ASC,
	[CodProducto] ASC,
	[CodComponente] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PM_Componente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PM_Componente](
	[CodComponente] [int] IDENTITY(1,1) NOT NULL,
	[Descripcion] [varchar](150) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Componente] PRIMARY KEY CLUSTERED 
(
	[CodComponente] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PM_Valores]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PM_Valores](
	[CodProducto] [varchar](20) NOT NULL,
	[CodComponente] [int] NOT NULL,
	[Precio] [float] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_PM_Valores] PRIMARY KEY CLUSTERED 
(
	[CodProducto] ASC,
	[CodComponente] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PolComBonifica]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PolComBonifica](
	[CliConfigCod] [int] NULL,
	[CliConfigDes] [nvarchar](40) NULL,
	[CliBonGpoCod] [nvarchar](40) NULL,
	[CodCliente] [nvarchar](40) NULL,
	[CliDescripcion] [nvarchar](80) NULL,
	[ProdConfigCod] [int] NULL,
	[ProdConfigDes] [nvarchar](40) NULL,
	[ProdBonGpoCod] [nvarchar](40) NULL,
	[CodProducto] [nvarchar](40) NULL,
	[ProdDescripcion] [nvarchar](80) NULL,
	[BonAplicaDesde] [datetime] NULL,
	[BonAplicaHasta] [datetime] NULL,
	[CantUn] [nvarchar](40) NULL,
	[CantMinima] [numeric](32, 6) NULL,
	[CantMultiple] [numeric](32, 6) NULL,
	[BonSupFree] [nvarchar](2) NULL,
	[BonOpcional] [nvarchar](2) NULL,
	[BonUnicaVez] [nvarchar](2) NULL,
	[BonProdCode] [nvarchar](40) NULL,
	[BonProdDesc] [nvarchar](80) NULL,
	[BonProdCant] [numeric](32, 6) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
	[RecordID] [bigint] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PolComDescuento]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PolComDescuento](
	[CliConfigCod] [int] NULL,
	[CliConfigDes] [nvarchar](40) NULL,
	[CliDescGpoCod] [nvarchar](40) NULL,
	[CodCliente] [nvarchar](40) NULL,
	[CliDescripcion] [nvarchar](80) NULL,
	[ProdConfigCod] [int] NULL,
	[ProdConfigDes] [nvarchar](40) NULL,
	[ProdDescGpoCod] [nvarchar](40) NULL,
	[CodProducto] [nvarchar](40) NULL,
	[ProdDescripcion] [nvarchar](80) NULL,
	[RecordID] [bigint] NULL,
	[DescAplicaDesde] [datetime] NULL,
	[DescAplicaHasta] [datetime] NULL,
	[BusquedaContinua] [nvarchar](2) NULL,
	[CantUn] [nvarchar](40) NULL,
	[CantDesde] [numeric](32, 6) NULL,
	[CantHasta] [numeric](32, 6) NULL,
	[Moneda] [nvarchar](10) NULL,
	[DescTotal] [numeric](32, 6) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PolComPrecios]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PolComPrecios](
	[CliConfigCod] [int] NULL,
	[CliConfigDes] [nvarchar](40) NULL,
	[CliPrecioGpoCod] [nvarchar](40) NULL,
	[CodCliente] [nvarchar](40) NULL,
	[CliDescripcion] [nvarchar](80) NULL,
	[ProdConfigCod] [int] NULL,
	[ProdConfigDes] [nvarchar](40) NULL,
	[CodProducto] [nvarchar](40) NULL,
	[ProdDescripcion] [nvarchar](80) NULL,
	[RecordID] [bigint] NULL,
	[PrecAplicaDesde] [datetime] NULL,
	[PrecAplicaHasta] [datetime] NULL,
	[BusquedaContinua] [nvarchar](2) NULL,
	[CantUn] [nvarchar](40) NULL,
	[CantDesde] [numeric](32, 6) NULL,
	[CantHasta] [numeric](32, 6) NULL,
	[Moneda] [nvarchar](10) NULL,
	[UnDePrecio] [numeric](32, 12) NULL,
	[PrecioTotal] [numeric](32, 6) NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PrincipioActivo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PrincipioActivo](
	[CodPrincipioActivo] [varchar](3) NOT NULL,
	[Descripcion] [varchar](30) NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Principio_Activo] PRIMARY KEY CLUSTERED 
(
	[CodPrincipioActivo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[productoHabilitacion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[productoHabilitacion](
	[CodProducto] [varchar](30) NOT NULL,
	[nivelNecesario] [int] NOT NULL,
	[STATUS] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[CodProducto] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ProductoLote]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ProductoLote](
	[CodProducto] [varchar](30) NOT NULL,
	[Lote] [varchar](30) NOT NULL,
	[FechaVencimiento] [datetime] NULL,
	[status] [bit] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_ProductoLote] PRIMARY KEY CLUSTERED 
(
	[CodProducto] ASC,
	[Lote] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Promocion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Promocion](
	[CodPromocion] [varchar](20) NOT NULL,
	[Descripcion] [varchar](30) NULL,
	[MensajeProm] [varchar](80) NULL,
	[CodProducto] [varchar](30) NULL,
	[CodBonificacion] [varchar](50) NULL,
	[Precio] [float] NULL,
	[status] [bit] NULL,
	[dates] [datetime] NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Promocion] PRIMARY KEY CLUSTERED 
(
	[CodPromocion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Rendicion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Rendicion](
	[codInstalacion] [int] NOT NULL,
	[codRendicion] [int] NOT NULL,
	[codVendedor] [varchar](10) NULL,
	[dates] [datetime] NOT NULL,
	[totalValores] [float] NULL,
	[cantRecibos] [int] NULL,
	[stamp] [timestamp] NULL,
	[status] [bit] NULL,
	[exported] [bit] NOT NULL,
 CONSTRAINT [PK_Rendicion] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codRendicion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Rendicion_Recibo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Rendicion_Recibo](
	[codInstalacion] [int] NOT NULL,
	[codRecibo] [int] NOT NULL,
	[codRendicion] [int] NOT NULL,
	[status] [char](1) NULL,
	[stamp] [timestamp] NULL,
	[exported] [int] NULL,
 CONSTRAINT [PK_Rendicion_Recibo] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codRecibo] ASC,
	[codRendicion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Rendicion_Valor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Rendicion_Valor](
	[codInstalacion] [int] NOT NULL,
	[codRendicion] [int] NOT NULL,
	[codDetalle] [int] NOT NULL,
	[rendido] [float] NOT NULL,
	[codRecibo] [int] NOT NULL,
	[exported] [bit] NOT NULL,
	[status] [char](1) NULL,
	[stamp] [timestamp] NULL,
 CONSTRAINT [PK_Rendicion_Valores] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codRendicion] ASC,
	[codDetalle] ASC,
	[codRecibo] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[rendicionPM]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[rendicionPM](
	[codInstalacion] [int] NOT NULL,
	[codRendicion] [int] NOT NULL,
	[codVendedor] [varchar](10) NOT NULL,
	[dates] [datetime] NULL,
	[totalValores] [float] NULL,
	[status] [char](1) NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_rendicionPM] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codRendicion] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[rendicionPMDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[rendicionPMDetalle](
	[codInstalacion] [int] NOT NULL,
	[codRendicion] [int] NOT NULL,
	[codCargaPM] [int] NOT NULL,
	[codCliente] [int] NOT NULL,
	[valor] [float] NOT NULL,
	[dates] [datetime] NULL,
	[status] [char](1) NULL,
	[stamp] [timestamp] NOT NULL,
 CONSTRAINT [PK_rendicionPMDetalle] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codRendicion] ASC,
	[codCargaPM] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Rol]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Rol](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Description] [varchar](50) NULL,
	[ShortDescription] [varchar](50) NULL,
 CONSTRAINT [PK_Rol] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[signature]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[signature](
	[actionCode] [int] NOT NULL,
	[codInstalacion] [int] NOT NULL,
	[entityType] [varchar](50) NOT NULL,
	[order] [int] NOT NULL,
	[signature] [varchar](8000) NULL,
	[type] [int] NOT NULL,
	[status] [bit] NULL,
	[stamp] [varbinary](8) NULL,
	[bmp] [image] NULL,
	[noSignReason] [int] NULL,
 CONSTRAINT [PK_actionSignature_1] PRIMARY KEY CLUSTERED 
(
	[actionCode] ASC,
	[codInstalacion] ASC,
	[entityType] ASC,
	[order] ASC,
	[type] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, FILLFACTOR = 70, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[UserConfiguration]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[UserConfiguration](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[CultureInfo] [varchar](100) NULL,
	[UtcOffset] [int] NULL,
	[isActive] [bit] NULL,
 CONSTRAINT [PK_UserConfiguration] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ValorAxa]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ValorAxa](
	[codValor] [varchar](255) NULL,
	[descripcion] [varchar](255) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ValorMapping]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ValorMapping](
	[codValor] [varchar](255) NULL,
	[descripcion] [varchar](255) NULL,
	[newCode] [varchar](255) NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Visita]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Visita](
	[codInstalacion] [int] NOT NULL,
	[codcliente] [varchar](10) NOT NULL,
	[fechahora] [datetime] NOT NULL,
	[codVendedor] [varchar](10) NULL,
	[sucursal] [varchar](15) NOT NULL,
	[tomoPedido] [bit] NOT NULL,
	[tomoCobranza] [bit] NOT NULL,
	[importePedido] [float] NOT NULL,
	[importeCobrado] [float] NOT NULL,
	[nroReciboCobrado] [varchar](20) NOT NULL,
	[observaciones] [varchar](255) NOT NULL,
	[dates] [datetime] NOT NULL,
	[status] [bit] NOT NULL,
	[stamp] [timestamp] NOT NULL,
	[fechaAlta] [datetime] NOT NULL,
	[userID] [int] NOT NULL,
 CONSTRAINT [PK_Visita] PRIMARY KEY CLUSTERED 
(
	[codInstalacion] ASC,
	[codcliente] ASC,
	[fechahora] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
ALTER TABLE [dbo].[_Net_CascadedeletionKey] ADD  CONSTRAINT [DF___Net_CascadedeletionKey_status]  DEFAULT ('A') FOR [status]
GO
ALTER TABLE [dbo].[_Net_ClientApplication] ADD  CONSTRAINT [DF_NET_ClientAplication_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_ClientApplication] ADD  CONSTRAINT [DF_NET_ClientAplication_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[_Net_ClientApplicationVersion] ADD  CONSTRAINT [DF__Net_ClientApplicationVersion_includeDate]  DEFAULT (getdate()) FOR [includeDate]
GO
ALTER TABLE [dbo].[_Net_ClientApplicationVersion] ADD  CONSTRAINT [DF__Net_ClientApplicationVersion_expirationDate]  DEFAULT (getdate()) FOR [expirationDate]
GO
ALTER TABLE [dbo].[_Net_ClientDevice] ADD  CONSTRAINT [DF_NET_ClientDevice_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_ClientPack_NoAplica] ADD  CONSTRAINT [DF__Net_ClientPack_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[_Net_ClientPack_NoAplica] ADD  CONSTRAINT [DF__Net_ClientPack_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_GenerateDefinition] ADD  CONSTRAINT [DF__Net_GenerateDefinition_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_GenerateDefinition] ADD  CONSTRAINT [DF__Net_GenerateDefinition_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[_Net_Images] ADD  CONSTRAINT [DF__Net_Images_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_InboxProcess] ADD  CONSTRAINT [DF___Net_InboxProcess_status]  DEFAULT ('A') FOR [status]
GO
ALTER TABLE [dbo].[_Net_SACDefinition] ADD  CONSTRAINT [DF_NET_ImportHeader_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_User_NoAplica] ADD  CONSTRAINT [DF__Net_User_KeyCode]  DEFAULT (newid()) FOR [KeyCode]
GO
ALTER TABLE [dbo].[_Net_User_NoAplica] ADD  CONSTRAINT [DF__Net_User_active]  DEFAULT (1) FOR [active]
GO
ALTER TABLE [dbo].[_Net_User_NoAplica] ADD  CONSTRAINT [DF_NET_User_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[_Net_User_NoAplica] ADD  CONSTRAINT [DF_NET_User_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_UserParameter_XX] ADD  CONSTRAINT [DF_Net_UserParameters_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_UserParameter_XX] ADD  CONSTRAINT [DF_Net_UserParameters_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[_Net_UserType] ADD  CONSTRAINT [DF_NET_UserType_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[_Net_UserType] ADD  CONSTRAINT [DF_NET_UserType_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[_Net_WebUser] ADD  CONSTRAINT [DF__Net_WebUser_showReports]  DEFAULT ((0)) FOR [showReports]
GO
ALTER TABLE [dbo].[_Net_WebUser] ADD  CONSTRAINT [DF__Net_WebUser_canApproveOrders]  DEFAULT ((0)) FOR [canApproveOrders]
GO
ALTER TABLE [dbo].[Bonificacion] ADD  CONSTRAINT [DF_Bonificacion_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Bonificacion] ADD  CONSTRAINT [DF_Bonificacion_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[Canal] ADD  CONSTRAINT [DF_Canal_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Canal] ADD  CONSTRAINT [DF_Canal_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[Cliente] ADD  CONSTRAINT [DF_Cliente_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Cliente] ADD  CONSTRAINT [DF_Cliente_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[ClienteDireccion] ADD  CONSTRAINT [DF_ClienteDireccion_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[ClienteVendedor] ADD  CONSTRAINT [DF_CLIENTEVENDEDOR_STATUS]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[Devolucion] ADD  CONSTRAINT [DF_Devolucion_exported]  DEFAULT ((0)) FOR [exported]
GO
ALTER TABLE [dbo].[Devolucion] ADD  CONSTRAINT [DF_Devolucion_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[devolucionDetalle] ADD  CONSTRAINT [DF_devolucionDetalle_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[DevoMotivos] ADD  CONSTRAINT [DF_devoMotivo_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[DevoProducto] ADD  CONSTRAINT [DF_DevoProducto_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[Documento] ADD  CONSTRAINT [DF_Documento_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[Documento] ADD  CONSTRAINT [DF_Documento_valorIVA]  DEFAULT ((-1)) FOR [valorIVA]
GO
ALTER TABLE [dbo].[GrupoLaboratorio] ADD  CONSTRAINT [DF_GrupoLaboratorio_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[GrupoLaboratorio] ADD  CONSTRAINT [DF_GrupoLaboratorio_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[Inventario] ADD  CONSTRAINT [DF_Inventario_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[InventarioDetalle] ADD  CONSTRAINT [DF_inventarioDetalle_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[Laboratorio] ADD  CONSTRAINT [DF_Laboratorio_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Laboratorio] ADD  CONSTRAINT [DF_Laboratorio_datesl]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[ListaPrecios] ADD  CONSTRAINT [DF_ListaPrecios_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[ListaPrecios] ADD  CONSTRAINT [DF_ListaPrecios_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[MapeoCanal] ADD  CONSTRAINT [DF_MapeoCanal_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[MapeoCanal] ADD  CONSTRAINT [DF_MapeoCanal_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[mensajeMail] ADD  CONSTRAINT [DF_mensajeMail_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[NotificacionCobranza] ADD  CONSTRAINT [DF_NOTIFICACIONCOBRANZA_DATES]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[NotificacionCobranza] ADD  CONSTRAINT [DF_NOTIFICACIONCOBRANZA_STATUS]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[Pedido] ADD  CONSTRAINT [DF_Pedido_exported]  DEFAULT (0) FOR [exported]
GO
ALTER TABLE [dbo].[Pedido] ADD  CONSTRAINT [DF_Pedido_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Pedido] ADD  CONSTRAINT [DF_Pedido_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[PedidoDetalle] ADD  CONSTRAINT [DF_PedidoDetalle_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[PedidoDetalle] ADD  CONSTRAINT [DF_PedidoDetalle_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[PedidoDetalleEstado] ADD  CONSTRAINT [DF_PedidoDetalleEstado_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[PrincipioActivo] ADD  CONSTRAINT [DF_Principio_Activo_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[PrincipioActivo] ADD  CONSTRAINT [DF_Principio_Activo_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[Producto] ADD  CONSTRAINT [DF_Producto_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Producto] ADD  CONSTRAINT [DF_Producto_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[Promocion] ADD  CONSTRAINT [DF_Promocion_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Promocion] ADD  CONSTRAINT [DF_Promocion_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[signature] ADD  CONSTRAINT [DF__actionSign__type__0CD3EFC3]  DEFAULT ((0)) FOR [type]
GO
ALTER TABLE [dbo].[signature] ADD  CONSTRAINT [DF_signature_status]  DEFAULT ((0)) FOR [status]
GO
ALTER TABLE [dbo].[User] ADD  CONSTRAINT [DF_Usr_PassBlanked]  DEFAULT ((0)) FOR [PassBlanked]
GO
ALTER TABLE [dbo].[User] ADD  CONSTRAINT [DF_User_codInstalacion]  DEFAULT ((502)) FOR [codInstalacion]
GO
ALTER TABLE [dbo].[User] ADD  CONSTRAINT [DF__User__bonificaci__1CFC3D38]  DEFAULT ((1)) FOR [bonificacionesLibres]
GO
ALTER TABLE [dbo].[Vendedor] ADD  CONSTRAINT [DF_Vendedor_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[Vendedor] ADD  CONSTRAINT [DF_Vendedor_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[Visita] ADD  CONSTRAINT [DF_Visita_dates]  DEFAULT (getdate()) FOR [dates]
GO
ALTER TABLE [dbo].[Visita] ADD  CONSTRAINT [DF_Visita_status]  DEFAULT (0) FOR [status]
GO
ALTER TABLE [dbo].[destinatarioMail]  WITH CHECK ADD  CONSTRAINT [FK__destinata__idMai__024846FC] FOREIGN KEY([idMail])
REFERENCES [dbo].[mensajeMail] ([id])
GO
ALTER TABLE [dbo].[destinatarioMail] CHECK CONSTRAINT [FK__destinata__idMai__024846FC]
GO
ALTER TABLE [dbo].[destinatarioMail]  WITH CHECK ADD  CONSTRAINT [FK_destinatarioMail_Vendedor] FOREIGN KEY([codvendedor])
REFERENCES [dbo].[Vendedor] ([CodVendedor])
GO
ALTER TABLE [dbo].[destinatarioMail] CHECK CONSTRAINT [FK_destinatarioMail_Vendedor]
GO
ALTER TABLE [dbo].[Devolucion]  WITH CHECK ADD  CONSTRAINT [FK_DEVOLUCION_DEVOMOTIVO] FOREIGN KEY([codMotivo])
REFERENCES [dbo].[DevoMotivos] ([codMotivo])
GO
ALTER TABLE [dbo].[Devolucion] CHECK CONSTRAINT [FK_DEVOLUCION_DEVOMOTIVO]
GO
ALTER TABLE [dbo].[devolucionDetalle]  WITH CHECK ADD  CONSTRAINT [FK_DEVOLUCIONDETALLE_DEVOMOTIVO] FOREIGN KEY([codMotivo])
REFERENCES [dbo].[DevoMotivos] ([codMotivo])
GO
ALTER TABLE [dbo].[devolucionDetalle] CHECK CONSTRAINT [FK_DEVOLUCIONDETALLE_DEVOMOTIVO]
GO
ALTER TABLE [dbo].[DevoProducto]  WITH CHECK ADD  CONSTRAINT [FK_DevoProducto_Laboratorio] FOREIGN KEY([codLab])
REFERENCES [dbo].[Laboratorio] ([CodLab])
GO
ALTER TABLE [dbo].[DevoProducto] CHECK CONSTRAINT [FK_DevoProducto_Laboratorio]
GO
ALTER TABLE [dbo].[ListaPrecios]  WITH NOCHECK ADD  CONSTRAINT [FK_ListaPrecios_Producto] FOREIGN KEY([CodProducto])
REFERENCES [dbo].[Producto] ([CodProducto])
GO
ALTER TABLE [dbo].[ListaPrecios] CHECK CONSTRAINT [FK_ListaPrecios_Producto]
GO
ALTER TABLE [dbo].[Producto]  WITH NOCHECK ADD  CONSTRAINT [FK_Producto_Laboratorio] FOREIGN KEY([CodLab])
REFERENCES [dbo].[Laboratorio] ([CodLab])
GO
ALTER TABLE [dbo].[Producto] CHECK CONSTRAINT [FK_Producto_Laboratorio]
GO
ALTER TABLE [dbo].[Producto]  WITH NOCHECK ADD  CONSTRAINT [FK_Producto_Principio_Activo] FOREIGN KEY([CodPrincipioActivo])
REFERENCES [dbo].[PrincipioActivo] ([CodPrincipioActivo])
GO
ALTER TABLE [dbo].[Producto] CHECK CONSTRAINT [FK_Producto_Principio_Activo]
GO
ALTER TABLE [dbo].[Promocion]  WITH NOCHECK ADD  CONSTRAINT [FK_Promocion_Bonificacion] FOREIGN KEY([CodBonificacion])
REFERENCES [dbo].[Bonificacion] ([CodBonificacion])
GO
ALTER TABLE [dbo].[Promocion] CHECK CONSTRAINT [FK_Promocion_Bonificacion]
GO
ALTER TABLE [dbo].[Promocion]  WITH NOCHECK ADD  CONSTRAINT [FK_Promocion_Producto] FOREIGN KEY([CodProducto])
REFERENCES [dbo].[Producto] ([CodProducto])
GO
ALTER TABLE [dbo].[Promocion] CHECK CONSTRAINT [FK_Promocion_Producto]
GO
ALTER TABLE [dbo].[Reci_aplica]  WITH CHECK ADD  CONSTRAINT [FK_Reci_aplica_Documento] FOREIGN KEY([codCliente], [compro_tipo], [numero_compro])
REFERENCES [dbo].[Documento] ([cliente], [compro_tipo], [numero_compro])
GO
ALTER TABLE [dbo].[Reci_aplica] CHECK CONSTRAINT [FK_Reci_aplica_Documento]
GO
ALTER TABLE [dbo].[Reci_aplica]  WITH CHECK ADD  CONSTRAINT [FK_Reci_aplica_Recibo] FOREIGN KEY([codInstalacion], [codrecibo])
REFERENCES [dbo].[Recibo] ([codInstalacion], [codRecibo])
GO
ALTER TABLE [dbo].[Reci_aplica] CHECK CONSTRAINT [FK_Reci_aplica_Recibo]
GO
ALTER TABLE [dbo].[Reci_Valor]  WITH CHECK ADD  CONSTRAINT [FK_Reci_Valores_Bancos] FOREIGN KEY([valor_Banco])
REFERENCES [dbo].[Banco] ([code])
GO
ALTER TABLE [dbo].[Reci_Valor] CHECK CONSTRAINT [FK_Reci_Valores_Bancos]
GO
ALTER TABLE [dbo].[Reci_Valor]  WITH CHECK ADD  CONSTRAINT [FK_Reci_Valores_Recibo] FOREIGN KEY([codInstalacion], [codrecibo])
REFERENCES [dbo].[Recibo] ([codInstalacion], [codRecibo])
GO
ALTER TABLE [dbo].[Reci_Valor] CHECK CONSTRAINT [FK_Reci_Valores_Recibo]
GO
ALTER TABLE [dbo].[Reci_Valor]  WITH CHECK ADD  CONSTRAINT [FK_Reci_Valores_Valores] FOREIGN KEY([valor_codi], [valo_tipo])
REFERENCES [dbo].[Valor] ([valor_codi], [valo_tipo])
GO
ALTER TABLE [dbo].[Reci_Valor] CHECK CONSTRAINT [FK_Reci_Valores_Valores]
GO
ALTER TABLE [dbo].[Rendicion_Recibo]  WITH CHECK ADD  CONSTRAINT [FK_Rendicion_Recibo_Recibo] FOREIGN KEY([codInstalacion], [codRecibo])
REFERENCES [dbo].[Recibo] ([codInstalacion], [codRecibo])
GO
ALTER TABLE [dbo].[Rendicion_Recibo] CHECK CONSTRAINT [FK_Rendicion_Recibo_Recibo]
GO
ALTER TABLE [dbo].[Rendicion_Recibo]  WITH CHECK ADD  CONSTRAINT [FK_Rendicion_Recibo_Rendicion] FOREIGN KEY([codInstalacion], [codRendicion])
REFERENCES [dbo].[Rendicion] ([codInstalacion], [codRendicion])
GO
ALTER TABLE [dbo].[Rendicion_Recibo] CHECK CONSTRAINT [FK_Rendicion_Recibo_Rendicion]
GO
ALTER TABLE [dbo].[Rendicion_Valor]  WITH CHECK ADD  CONSTRAINT [FK_Rendicion_Valores_Reci_Valores] FOREIGN KEY([codInstalacion], [codRecibo], [codDetalle])
REFERENCES [dbo].[Reci_Valor] ([codInstalacion], [codrecibo], [codDetalle])
GO
ALTER TABLE [dbo].[Rendicion_Valor] CHECK CONSTRAINT [FK_Rendicion_Valores_Reci_Valores]
GO
ALTER TABLE [dbo].[Rendicion_Valor]  WITH CHECK ADD  CONSTRAINT [FK_Rendicion_Valores_Rendicion] FOREIGN KEY([codInstalacion], [codRendicion])
REFERENCES [dbo].[Rendicion] ([codInstalacion], [codRendicion])
GO
ALTER TABLE [dbo].[Rendicion_Valor] CHECK CONSTRAINT [FK_Rendicion_Valores_Rendicion]
GO
ALTER TABLE [dbo].[Valor]  WITH CHECK ADD  CONSTRAINT [FK_Valores_TipoValores] FOREIGN KEY([valo_tipo])
REFERENCES [dbo].[TipoValor] ([valo_tipo])
GO
ALTER TABLE [dbo].[Valor] CHECK CONSTRAINT [FK_Valores_TipoValores]
GO
/****** Object:  StoredProcedure [dbo].[DCY_SP_ALERTA_Descuento_Fuera_de_fecha]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE Procedure [dbo].[DCY_SP_ALERTA_Descuento_Fuera_de_fecha]
AS

SELECT Vendedor.Nombre, reci_aplica.codrecibo,
	dc.compro_codi,
 	reci_aplica.codCliente, 
        cl.RazonSocial,
	reci_aplica.numero_compro,
 	dc.importe, 
	reci_aplica.saldo_anterior, 
	reci_aplica.importecobrado,
	(saldo_anterior-importecobrado) AS 'descuento',
	reci_aplica.descuento1_porc,
 	Recibo.dates,
 	dc.venci_fecha,
 	dc.fecha_compro,
 	(dc.venci_fecha- dc.fecha_compro)-2 AS 'vencimientos', 
	(Recibo.dates-dc.venci_fecha)-2 AS 'diferencia'
FROM documento dc,
	 NetOrderDom.dbo.reci_aplica reci_aplica,
	 NetOrderDom.dbo.Recibo Recibo,
	 NetOrderDom.dbo.Vendedor Vendedor,
	 cliente cl
WHERE Recibo.codInstalacion = reci_aplica.codInstalacion 
	AND Recibo.codRecibo = reci_aplica.codrecibo
	AND Recibo.codCliente = reci_aplica.codCliente 
	AND Vendedor.CodVendedor = Recibo.codVendedor 	
	AND dc.cliente = reci_aplica.codCliente 
	AND dc.cliente = cl.codcliente
	AND dc.compro_tipo = reci_aplica.compro_tipo 	
	AND dc.numero_compro = reci_aplica.numero_compro 	
	AND ((reci_aplica.descuento1_porc>0) 
	AND (Recibo.dates>(getdate()-2)) AND (reci_aplica.vencido=1))
	and reci_aplica.compro_tipo= 'F'
	AND (Recibo.dates-dc.venci_fecha) > 5
	AND Vendedor.CodVendedor in ('RA',
					'LRO',
					'FAC',
					'LHL',
					'RPR',
					'FCC',
					'FCC2',
					'VFC',
					'FCS',
					'FCE',
					'LJG',
					'LAC',
					'LMA',
					'LLP',
					'LL-S',
					'RSE',
					'JA-L',
					'LJH',
					'WAG',
					'TS',
					'LMO',
					'LL',
					'LRT',
					'LJR',
					'LDC',
					'LRP',
					'WC')








GO
/****** Object:  StoredProcedure [dbo].[DCY_SP_ALERTA_Descuento_Fuera_de_fecha_LetII]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE Procedure [dbo].[DCY_SP_ALERTA_Descuento_Fuera_de_fecha_LetII]
AS

SELECT Vendedor.Nombre, reci_aplica.codrecibo,
	dc.compro_codi,
 	reci_aplica.codCliente, 
        cl.RazonSocial,
	reci_aplica.numero_compro,
 	dc.importe, 
	reci_aplica.saldo_anterior, 
	reci_aplica.importecobrado,
	(saldo_anterior-importecobrado) AS 'descuento',
	reci_aplica.descuento1_porc,
 	Recibo.dates,
 	dc.venci_fecha,
 	dc.fecha_compro,
 	(dc.venci_fecha- dc.fecha_compro)-2 AS 'vencimientos', 
	(Recibo.dates-dc.venci_fecha)-2 AS 'diferencia'
FROM NetOrderDom.dbo.documento dc,
	 NetOrderDom.dbo.reci_aplica reci_aplica,
	 NetOrderDom.dbo.Recibo Recibo,
	 NetOrderDom.dbo.Vendedor Vendedor,
	 cliente cl
WHERE Recibo.codInstalacion = reci_aplica.codInstalacion 
	AND Recibo.codRecibo = reci_aplica.codrecibo
	AND Recibo.codCliente = reci_aplica.codCliente 
	AND Vendedor.CodVendedor = Recibo.codVendedor 	
	AND dc.cliente = reci_aplica.codCliente 
	AND dc.cliente = cl.codcliente
	AND dc.compro_tipo = reci_aplica.compro_tipo 	
	AND dc.numero_compro = reci_aplica.numero_compro 	
	AND ((reci_aplica.descuento1_porc>0) 
	AND (Recibo.dates>(getdate()-2)) AND (reci_aplica.vencido=1))
	and reci_aplica.compro_tipo= 'F'
	AND (Recibo.dates-dc.venci_fecha) > 5
	AND Vendedor.CodVendedor in ('LMJ',
					'LM',
					'FC',
					'TC',
					'HM',
					'MG',
					'LN-L',
					'JH',
					'JC-L',
					'MT',
					'JH2',
					'JH-CB',
					'JHE',
					'JRR',
					'OU',
					'LR',
					'RP',
					'MJ',
					'DC',
					'RM',
					'SF',
					'VGR')





GO
/****** Object:  StoredProcedure [dbo].[DCY_SP_ALERTA_Descuento_No_autorizado]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE Procedure [dbo].[DCY_SP_ALERTA_Descuento_No_autorizado]
AS

SELECT Vendedor.Nombre, reci_aplica.codrecibo,
	dc.compro_codi,
 	reci_aplica.codCliente, 
        cl.RazonSocial,
	reci_aplica.numero_compro,
 	dc.importe, 
	reci_aplica.saldo_anterior, 
	reci_aplica.importecobrado,
	(saldo_anterior-importecobrado) AS 'descuento',
	reci_aplica.descuento1_porc,
 	Recibo.dates,
 	dc.venci_fecha,
 	dc.fecha_compro,
 	(dc.venci_fecha- dc.fecha_compro)-2 AS 'vencimientos', 
	(Recibo.dates-dc.venci_fecha)-2 AS 'diferencia'
FROM documento dc,
	 NetOrderDom.dbo.reci_aplica reci_aplica,
	 NetOrderDom.dbo.Recibo Recibo,
	 NetOrderDom.dbo.Vendedor Vendedor,
	 cliente cl
WHERE Recibo.codInstalacion = reci_aplica.codInstalacion 
	AND Recibo.codRecibo = reci_aplica.codrecibo
	AND Recibo.codCliente = reci_aplica.codCliente 
	AND Vendedor.CodVendedor = Recibo.codVendedor 	
	AND dc.cliente = reci_aplica.codCliente 
	AND dc.cliente = cl.codcliente
	AND dc.compro_tipo = reci_aplica.compro_tipo 	
	AND dc.numero_compro = reci_aplica.numero_compro 	
	AND ((reci_aplica.descuento1_porc>0) 
	AND (Recibo.dates>(getdate()-5))) 
	and reci_aplica.descuento1_porc > 3
	and reci_aplica.compro_tipo = 'F'
	and cl.codcliente not in ('22857',
					'11881',
					'10836',
					'33196',
					'23516',
					'10407',
					'10380',
					'16668',
					'18828',
					'29515',
					'30320',
					'30203',
					'11487',
					'23540',
					'25641',
					'16044',
					'23500',
					'10030',
					'11434',
					'22447',
					'25648',
					'44280',
					'12130',
					'25122',
					'44615',
					'23217',
					'24687',
					'24288',
					'22380',
					'17777',
					'20277',
					'23465',
					'10611',
					'30230',
					'44400',
					'44171',
					'20032',
					'23114',
					'23663',
					'27026',
					'22502',
					'44169',
					'22777',
					'10837',
					'10831',
					'22930',
					'22775',
					'10958',
					'42454',
					'12543',
					'23118',
					'13570',
					'23661',
					'44247',
					'24227',
					'22305',
					'44627',
					'12990',
					'22215',
					'18827',
					'20350',
					'11063',
					'20499',
					'27022',
					'23660',
					'10966',
					'44320',
					'22667',
					'22054',
					'24920',
					'21991',
					'22150',
					'10957',
					'27006',
					'20165',
					'22162',
					'27005',
					'22510',
					'22431',
					'23044',
					'22452',
					'22582',
					'22944',
					'21238',
					'11491',
					'20634',
					'23160',
					'20117',
					'10700',
					'21430',
					'10866',
					'11670',
					'23090',
					'22184',
					'22344',
					'44201',
					'21446',
					'10605',
					'44144',
					'22453',
					'21258',
					'21588',
					'22636',
					'21259',
					'44245',
					'10755')
GO
/****** Object:  StoredProcedure [dbo].[DCY_SP_PARTE_DE_VISITA_NET_ORDER]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[DCY_SP_PARTE_DE_VISITA_NET_ORDER]

AS

select ve.Nombre as vendedor, 
fechaAlta, 
fechahora as Fecha, 
importePedido ,    
importeCobrado , 
c.codcliente,  
c.Nombre as Cliente, 
observaciones 
from  Visita V , 
cliente c ,   
Vendedor Ve
where v.codcliente = c.codcliente 
and  Ve.codVendedor =  c.codVendedor
and (select datepart (mm, getdate()) ) = (select datepart (mm, fechaAlta) )
and (select datepart (yy, getdate()) ) = (select datepart (yy, fechaAlta) )
order by   ve.Nombre,   fechaAlta
GO
/****** Object:  StoredProcedure [dbo].[donde_ocurre]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[donde_ocurre]
@texto varchar(255)
AS

PRINT 'El Texto: ' + @texto
PRINT 'Ocurre en los siguientes Stored Procedures:'
PRINT '  '

SELECT so.name
FROM sys.objects so
	INNER JOIN sys.sql_modules sy ON so.object_id = sy.object_id
WHERE sy.[definition] LIKE '%' + @texto + '%'
ORDER BY so.name
GO
/****** Object:  StoredProcedure [dbo].[gen_banco]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_banco] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END
	
		
	SELECT code, [dbo].[ClearCharacters](description) AS description, status
	FROM Banco 
	WHERE 
		(@full = 1 and status = 0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_ClienteHabilitacion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[gen_ClienteHabilitacion] 
	(
  	  @UserID INTEGER,  
	  @LastStamp BINARY(8),  
	  @Stamp BINARY(8),  
	  @full BIT  
	)
 AS  
BEGIN
	DECLARE @CodVendedor varchar(10)    
	SET    @CodVendedor		= dbo.fc_CodVendedor(@UserID)  

	IF ((select coddevice from _net_user where userid = @userid) <> 3)
		RETURN
  
	SELECT 
		c.[CodCliente], 
		ISNULL(nroRegistro, '') AS nroRegistro,
		ISNULL(tipoRegistro, '') AS tipoRegistro,
		ISNULL(fechaVencimiento, CONVERT(DATETIME,'20990101')) AS fechaVencimiento,
		ISNULL(fechaExtensionVencimiento, CONVERT(DATETIME,'20000101')) AS fechaExtensionVencimiento,
		ISNULL(nivelDeHabilitacion,0) AS nivelDeHabilitacion,
		(CASE WHEN cv.[status]  =1 THEN 1 ELSE ch.status END) AS status

	FROM [Cliente] c
		INNER JOIN dbo.fc_GetVendedorCliente(@CodVendedor, @full) cv ON
			cv.CodCliente = c.CodCliente
		INNER JOIN clienteHabilitacion ch ON ch.CodCliente = c.CodCliente
	WHERE
		(@full = 1 AND c.[status] =0 AND ch.status = 0)
		OR
		(@full = 0 AND (c.stamp BETWEEN @LastStamp and @Stamp OR ch.stamp BETWEEN @LastStamp and @Stamp OR cv.stamp BETWEEN @LastStamp and @Stamp))
		
			
END
GO
/****** Object:  StoredProcedure [dbo].[gen_clienteLote]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



/* Alter (GEN_DEVOPRODUCTO) */
CREATE PROCEDURE [dbo].[gen_clienteLote] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN

	IF ((select coddevice from _net_user where userid = @userid) = 1)
	BEGIN
		RETURN
	END

	DECLARE @CodVendedor varchar(10)

	SET @CodVendedor = dbo.fc_CodVendedor(@UserID)

		SELECT
			id,CodProducto,clienteLote.codCliente,lote,cantidad,fechaVencimientoLote,clienteLote.status
		FROM clienteLote
		LEFT JOIN ClienteVendedor cv on cv.CodCliente = clienteLote.codCliente AND cv.status = 0 AND cv.CodVendedor = @CodVendedor
		LEFT JOIN Cliente c ON c.CodCliente = clienteLote.CodCliente AND c.CodVendedor = @CodVendedor AND c.status = 0
		WHERE
			(cv.CodVendedor IS NOT NULL OR c.CodVendedor IS NOT NULL) AND
			((@full = 1 and clienteLote.status = 0)
			OR
			(@full = 0 AND clienteLote.stamp BETWEEN @LastStamp and @Stamp
			))
END
GO
/****** Object:  StoredProcedure [dbo].[gen_Conjuntos]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_Conjuntos] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

SELECT [c].[CodConjunto] ,
       dbo.[ClearCharacters](c.[Descripcion]) AS Descripcion,
       LOWER([c].[GruPrecio]) AS [GruPrecio] ,
       LOWER([c].[GruDescuento]) AS [GruDescuento] ,
       LOWER([c].[GruBonificacion]) AS [GruBonificacion] ,
       [c].[status]
	FROM [dbo].[Conjuntos] [c] 
	WHERE 
		(@full = 1 and [c].status = 0)
		OR
		(@full = 0 AND [c].stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_ConjuntosVendedores]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_ConjuntosVendedores] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	DECLARE @CodVendedor varchar(10)    
	SET    @CodVendedor		= dbo.fc_CodVendedor(@UserID)  

SELECT [cv].[CodConjunto] ,
	   dbo.[ClearCharacters](cv.[Descripcion]) AS Descripcion,
       [cv].[TipoOperacion] ,
       dbo.[ClearCharacters](cv.[TipoOperacionDesc]) AS TipoOperacionDesc ,
       [cv].[EmplCod] ,
       [cv].[EmplNombre] ,
       [cv].[SoloLectura] ,
       [cv].[PredMovilidad] ,
       [cv].[status]
	FROM [dbo].[ConjuntosVendedores] [cv]  
	WHERE --[cv].[EmplCod] = @CodVendedor AND
		(@full = 1 and [cv].status = 0)
		OR
		(@full = 0 AND [cv].stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_dependiente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- ================================================
-- Template generated from Template Explorer using:
-- Create Procedure (New Menu).SQL
--
-- Use the Specify Values for Template Parameters 
-- command (Ctrl-Shift-M) to fill in the parameter 
-- values below.
--
CREATE PROCEDURE	[dbo].[gen_dependiente]
	@UserID INTEGER,
	@LastStamp BINARY(8),
	@Stamp BINARY(8),
	@full BIT
AS
BEGIN
	DECLARE @CodVendedor varchar(10)

	SET @CodVendedor = dbo.fc_CodVendedor(@UserID)
	SELECT d.[codDependiente]
		  ,d.[codCliente]
		  ,d.[codInstalacion]
		  ,d.[name]
		  ,d.[lastname]
		  ,d.[status]
		  , 1 AS [exported]
	  FROM [dbo].[dependiente] d
	  INNER JOIN [dbo].[ClienteVendedor] cv ON d.codCliente = cv.CodCliente AND cv.CodVendedor = @CodVendedor 
	  WHERE
			cv.CodVendedor = @CodVendedor AND
			(
			(@full = 1 and d.status = 0)
			OR (@full = 0 AND d.stamp BETWEEN @LastStamp and @Stamp)
			)
END
GO
/****** Object:  StoredProcedure [dbo].[GEN_DESCUENTO_CANAL_PRODUCTO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[GEN_DESCUENTO_CANAL_PRODUCTO] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN
 SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

 	if (@full = 0 AND 0 =(SELECT COUNT(*) FROM DESCUENTO_CANAL_PRODUCTO WHERE stamp BETWEEN @LastStamp and @Stamp))
	BEGIN
		print 'nada para enviar'
		RETURN
	END
	print 'sigo'

 
	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT  codCanal, ProductoCode, Descuento, uni_desde, uni_hasta, dcp.status
		FROM 
			Descuento_Canal_Producto dcp WITH(NOLOCK)
		WHERE
     	 dcp.status = 0
			
	END
	IF (1 <> (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT row_number() over( order by  CodCanal, ProductoCode, Descuento) ID, CodCanal, ProductoCode, Descuento, uni_desde, uni_hasta, dcp.status
		FROM Descuento_Canal_Producto dcp WITH(NOLOCK)
		WHERE
     	 dcp.status = 0
	END

END

GO
/****** Object:  StoredProcedure [dbo].[GEN_DESCUENTO_CLIENTE_PRODUCTO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[GEN_DESCUENTO_CLIENTE_PRODUCTO] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN
	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT row_number() over( order by  ClienteID, ProductoCode, Descuento) ID, ClienteID, ProductoCode, Descuento, uni_desde, uni_hasta, Aplica_Otros, Aplica_Bonif, status
		FROM Descuento_Cliente_Producto
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp))
	END
	IF (1 <> (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT row_number() over( order by  ClienteID, ProductoCode, Descuento) ID, ClienteID, ProductoCode, Descuento, uni_desde, uni_hasta, Aplica_Otros, Aplica_Bonif, status
		FROM Descuento_Cliente_Producto
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
			)
	END

END
GO
/****** Object:  StoredProcedure [dbo].[GEN_DESCUENTO_COMBO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: GEN_DESCUENTO_COMBO */
CREATE PROCEDURE [dbo].[GEN_DESCUENTO_COMBO] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN
	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT ID, imp_Minimo, ProductoCode, Descuento, uni_desde, uni_hasta, combo_id, status
		FROM Descuento_Combo
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp))
	END
	IF (1 <> (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT ID, imp_Minimo, ProductoCode, Descuento, uni_desde, uni_hasta, combo_id, status
		FROM Descuento_Combo
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
			)
	END

END
GO
/****** Object:  StoredProcedure [dbo].[GEN_DESCUENTO_LABORATORIO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: GEN_DESCUENTO_LABORATORIO */
CREATE PROCEDURE [dbo].[GEN_DESCUENTO_LABORATORIO] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN
	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT ID, CodLab, Descuento, Imp_Minimo, Imp_Maximo, Aplica_Bonificacion, Aplica_descuentos, status
		FROM Descuento_Laboratorio
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp))
	END
	IF (1 <> (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT ID, CodLab, Descuento, Imp_Minimo, Imp_Maximo, Aplica_Bonificacion, Aplica_descuentos, status
		FROM Descuento_Laboratorio
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
			)
	END

END
GO
/****** Object:  StoredProcedure [dbo].[GEN_DESCUENTO_LINEA_AUDIT]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: GEN_DESCUENTO_LINEA_AUDIT */
CREATE PROCEDURE [dbo].[GEN_DESCUENTO_LINEA_AUDIT] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN
	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		--WIN32
		SELECT InstalacionCode, PedidoCode, ProductoCode, Tipo_Descuento, Descuento_porcentaje, Monto_Original, Monto_Descuento, Exclusivo, status
		FROM Descuento_Linea_Audit
		WHERE
			(@full = 1 and status = 0)
	END
	IF (1 <> (select coddevice from _net_user where userid = @userid))
	BEGIN
		--PDA
		SELECT InstalacionCode, PedidoCode, ProductoCode, Tipo_Descuento, Descuento_porcentaje, Monto_Original, Monto_Descuento, Exclusivo, status, 1 as exported
		FROM Descuento_Linea_Audit
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
			)
	END

END
GO
/****** Object:  StoredProcedure [dbo].[GEN_DESCUENTO_PRODUCTO]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: GEN_DESCUENTO_PRODUCTO */
CREATE PROCEDURE [dbo].[GEN_DESCUENTO_PRODUCTO] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN
	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT ID, Descuento, uni_desde, uni_hasta, ProductoCode, status
		FROM Descuento_Producto
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp))
	END
	IF (1 <> (select coddevice from _net_user where userid = @userid))
	BEGIN
		SELECT ID, Descuento, uni_desde, uni_hasta, ProductoCode, status
		FROM Descuento_Producto
		WHERE
     		(
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
			)
	END

END
GO
/****** Object:  StoredProcedure [dbo].[gen_devolucion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[gen_devolucion] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())


	SELECT codDevolucion, codInstalacion, CodVendedor, codCliente, comproCodi, sucursal, nrofactura, dates, vendible, origen, codMotivo, codConjunto, status, 2 as exported
	FROM devolucion
	WHERE
		codInstalacion = @userid AND
		dates > @fromdate		 AND
		(
		(@full = 1 and status = 0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_devolucionDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (GEN_DEVOLUCIONDETALLE) */
CREATE PROCEDURE [dbo].[gen_devolucionDetalle] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())


	SELECT devolucionDetalle.codDevolucion, devolucionDetalle.codInstalacion, codProducto, devolucionDetalle.codMotivo, cantidad, fraccion, devolucionDetalle.status
	FROM devolucion
	     INNER JOIN devolucionDetalle ON
				devolucionDetalle.codDevolucion  = devolucion.codDevolucion AND
				devolucionDetalle.codInstalacion = devolucion.codInstalacion
	WHERE
		devolucionDetalle.codInstalacion = @userid AND
		devolucion.dates > @fromdate		 AND
		(
			(@full = 1 and devolucion.status = 0)
			OR
			(@full = 0 AND devolucion.stamp BETWEEN @LastStamp and @Stamp)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_devoMotivos]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (GEN_DEVOMOTIVOS) */
CREATE PROCEDURE [dbo].[gen_devoMotivos] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN

	IF EXISTS (SELECT * FROM devoMotivos  WHERE (stamp between @lastStamp AND @stamp AND @full = 0) OR @full = 1 )
	BEGIN
	SELECT [CodMotivo], [dbo].[ClearCharacters](Descripcion) AS Descripcion, vendible, status
	FROM devoMotivos
	WHERE [status] = 0
		
	END
END
GO
/****** Object:  StoredProcedure [dbo].[gen_devoProducto]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (GEN_DEVOPRODUCTO) */
CREATE PROCEDURE [dbo].[gen_devoProducto] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN

	IF ((select coddevice from _net_user where userid = @userid) = 1)
	BEGIN
		RETURN
	END


	if ((SELECT COUNT(*) FROM dbo.fc_getGrupoLab(@userid)) = 0)
	BEGIN
		SELECT
			CodProducto, CodBarra as  CodBarras, [Descripcion] as description, codlab as cod_lab, activo, status
		FROM devoProducto
		WHERE
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp
			)
	END
	ELSE
	BEGIN
		SELECT
			CodProducto, CodBarra as  CodBarras, [Descripcion] as description, devoProducto.codlab as cod_lab, activo, status
		FROM
			devoProducto
			INNER JOIN dbo.fc_getGrupoLab(@userid) grupos ON grupos.codlab = devoproducto.codlab COLLATE database_default
		WHERE
			(@full = 1 and status = 0)
			OR
			(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp
			)
	END
END
GO
/****** Object:  StoredProcedure [dbo].[gen_documentosEntregados]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_documentosEntregados]
(
	@UserID int, 
	@LastStamp	binary(8), 
	@Stamp		binary(8), 
	@full		bit
) 
AS 
BEGIN

	DECLARE @CodUser VARCHAR
	if (@full = 0 AND NOT EXISTS(SELECT TOP 1 * FROM documentosEntregados WITH (NOLOCK) WHERE stamp BETWEEN  @LastStamp AND @Stamp))            
	BEGIN          
		RETURN          
	END
	
	SELECT @CodUser = dbo.fc_CodVendedor(@UserID)  

	SELECT 
	codEntrega,
	codCliente,
	fecha,
	status
	
	FROM documentosEntregados de WITH (NOLOCK) 
	WHERE de.codInstalacion = @CodUser 
	and status = 'A'
	AND (
		(@full <> 0)
		OR 
		(@full = 0 AND (de.stamp between @lastStamp AND @stamp)) 				
	)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_EnvioMail]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =============================================
-- Author:		<Author,,Name>
-- Create date: <Create Date,,>
-- Description:	<Description,,>
-- =============================================
CREATE PROCEDURE [dbo].[gen_EnvioMail] 
	@UserID INTEGER,
	@LastStamp BINARY(8),
	@Stamp BINARY(8),
	@full BIT
AS
BEGIN
	DECLARE @CodVendedor varchar(10)
	SET @CodVendedor = dbo.fc_CodVendedor(@UserID)

    -- Insert statements for procedure here
	SELECT DISTINCT
    em.CodEnvio,
    em.CodPedido,
    em.CodDevolucion,
	em.CodRecibo,
    em.CodInstalacion,
    em.UserID,
    em.Mail,
    em.cc,
    em.Enviado,
    em.[isDefault],
    1 AS [exported]
	FROM 
		[dbo].[EnvioMail] em
	LEFT JOIN 
		[dbo].[Pedido] p ON em.CodPedido = p.CodPedido AND em.UserID = p.UserID
	LEFT JOIN 
		[dbo].[Devolucion] d ON em.CodDevolucion = d.codDevolucion AND em.CodInstalacion = d.codInstalacion
	LEFT JOIN
		[dbo].[Recibo] r ON  em.CodRecibo =  r.codRecibo AND em.CodInstalacion = r.codInstalacion
	INNER JOIN 
		[dbo].[ClienteVendedor] cv ON COALESCE(p.CodCliente, d.CodCliente, r.CodCliente) = cv.CodCliente
	WHERE
		cv.CodVendedor = @CodVendedor
		AND (
			(@full = 1)
			OR (@full = 0 AND em.stamp BETWEEN @LastStamp and @Stamp)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_inventario]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_inventario] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())

	SELECT codInventario, codInstalacion, codCliente, dates, status, 0 as exported
	FROM Inventario
	WHERE
		codInstalacion = @userid AND
		dates > @fromdate		 AND
		(
		(@full = 1 and status = 0)
		--OR (@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
		)
END

GO
/****** Object:  StoredProcedure [dbo].[gen_inventarioDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_inventarioDetalle] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())


	SELECT InventarioDetalle.codInventario, InventarioDetalle.codInstalacion, codProducto,Lote, cantidad, Inventario.status, 0 as exported
	FROM Inventario
	     INNER JOIN InventarioDetalle ON
				InventarioDetalle.codInventario  = Inventario.codInventario AND
				InventarioDetalle.codInstalacion = Inventario.codInstalacion
	WHERE
		InventarioDetalle.codInstalacion = @userid AND
		Inventario.dates > @fromdate		 AND
		(
			(@full = 1 and Inventario.status = 0)
			--OR (@full = 0 AND Inventario.stamp BETWEEN @LastStamp and @Stamp)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_lanzamiento]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_lanzamiento]
(
	@UserID INTEGER,  
	@LastStamp BINARY(8),  
	@Stamp BINARY(8),  
	@full BIT
)  
 AS  
    
BEGIN
	SELECT 
			codigo, 
			codProducto , 
			dates , 
			warningDuracionDias , 
			warningDesdeDias , 
			[status]

	FROM
		Lanzamiento
	WHERE	
		(@full = 1 AND [STATUS] = 0)
		OR
		(@full = 0 AND stamp between @LastStamp and @stamp)  
END  


GO
/****** Object:  StoredProcedure [dbo].[gen_mail]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[gen_mail]   
@UserID INTEGER,  
@LastStamp BINARY(8),  
@Stamp BINARY(8),  
@full BIT  
 AS  
BEGIN  
   
 IF not exists(select coddevice from _net_user where userid = @userid and coddevice = 2)  
 BEGIN  
  RETURN  
 END  
    
 DECLARE @CodVendedor varchar(10)  
 SET  @CodVendedor = dbo.fc_CodVendedor(@UserID)  
   
 SELECT  
  [id],  
  [subject],  
  [messageBody],  
  [fecha],  
  ISNULL((SELECT fullname FROM _net_webuser where id = [remitente]), '') as [remitente],  
  status  
 FROM mensajeMail  
   INNER JOIN destinatarioMail ON  
   destinatarioMail.idMail   = mensajeMail.id AND  
   destinatarioMail.codVendedor = @CodVendedor  
 WHERE   
  @full = 0 AND stamp BETWEEN @LastStamp and @Stamp    
END  

GO
/****** Object:  StoredProcedure [dbo].[gen_mapeoCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_mapeoCanal] 
	(
  	  @UserID INTEGER,  
	  @LastStamp BINARY(8),  
	  @Stamp BINARY(8),  
	  @full BIT  
	)
 AS  
BEGIN
	DECLARE @CodVendedor varchar(10)    
	SET    @CodVendedor		= dbo.fc_CodVendedor(@UserID)  

	IF ((select coddevice from _net_user where userid = @userid) <> 3)
		RETURN
  
	SELECT 
		c.CodCliente,
		mc.CodLab,
		mc.CodCanal,
		(CASE WHEN cv.[status]  =1 THEN 1 ELSE mc.status END) AS status

	FROM [Cliente] c
		INNER JOIN dbo.fc_GetVendedorCliente(@CodVendedor, @full) cv ON
			cv.CodCliente = c.CodCliente
		INNER JOIN mapeoCanal mc ON mc.CodCliente = c.CodCliente
	WHERE
		(@full = 1 AND c.[status] =0 AND mc.status = 0)
		OR
		(@full = 0 AND (c.stamp BETWEEN @LastStamp and @Stamp OR mc.stamp BETWEEN @LastStamp and @Stamp OR cv.stamp BETWEEN @LastStamp and @Stamp))
		
			
END
GO
/****** Object:  StoredProcedure [dbo].[gen_PM_Componente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_PM_Componente] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END
	
	SELECT CodComponente, Descripcion, [status]
	FROM PM_Componente 
	WHERE 
		(@full = 1 and status = 0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_PM_Valores]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_PM_Valores] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END
	
	SELECT CodProducto, CodComponente, Precio, [status]
	FROM PM_Valores
	WHERE 
		(@full = 1 and status = 0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_PolComBonifica]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_PolComBonifica] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

SELECT [pcb].[CliConfigCod] ,
       [pcb].[CliConfigDes] ,
       LOWER([pcb].[CliBonGpoCod]) AS [CliBonGpoCod],
       [pcb].[CodCliente] ,
       [pcb].[CliDescripcion] ,
       [pcb].[ProdConfigCod] ,
       [pcb].[ProdConfigDes] ,
       [pcb].[ProdBonGpoCod] ,
       [pcb].[CodProducto] ,
       [pcb].[ProdDescripcion] ,
       [pcb].[BonAplicaDesde] ,
       [pcb].[BonAplicaHasta] ,
       [pcb].[CantUn] ,
       [pcb].[CantMinima] ,
       [pcb].[CantMultiple] ,
       [pcb].[BonSupFree] ,
       [pcb].[BonOpcional] ,
       [pcb].[BonUnicaVez] ,
       [pcb].[BonProdCode] ,
       [pcb].[BonProdDesc] ,
       [pcb].[BonProdCant] ,
       [pcb].[status],
	   [pcb].[RecordID]
	FROM [dbo].[PolComBonifica] [pcb]
	WHERE 
		(@full = 1 and [pcb].status = 0)
		OR
		(@full = 0 AND [pcb].stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_PolComDescuento]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_PolComDescuento] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

SELECT [pcd].[CliConfigCod] ,
       [pcd].[CliConfigDes] ,
       LOWER([pcd].[CliDescGpoCod]) AS [CliDescGpoCod] ,
       [pcd].[CodCliente] ,
       [pcd].[CliDescripcion] ,
       [pcd].[ProdConfigCod] ,
       [pcd].[ProdConfigDes] ,
       [pcd].[ProdDescGpoCod] ,
       [pcd].[CodProducto] ,
       [pcd].[ProdDescripcion] ,
       [pcd].[RecordID] ,
       [pcd].[DescAplicaDesde] ,
       [pcd].[DescAplicaHasta] ,
       [pcd].[BusquedaContinua] ,
       [pcd].[CantUn] ,
       [pcd].[CantDesde] ,
       [pcd].[CantHasta] ,
       [pcd].[Moneda] ,
       [pcd].[DescTotal] ,
       [pcd].[status]
	FROM [dbo].[PolComDescuento] [pcd]
	WHERE 
		(@full = 1 and [pcd].status = 0)
		OR
		(@full = 0 AND [pcd].stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_PolComPrecios]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_PolComPrecios] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

SELECT [pcp].[CliConfigCod] ,
       [pcp].[CliConfigDes] ,
       lower([pcp].[CliPrecioGpoCod]) AS [CliPrecioGpoCod],
       [pcp].[CodCliente] ,
       [pcp].[CliDescripcion] ,
       [pcp].[ProdConfigCod] ,
       [pcp].[ProdConfigDes] ,
       [pcp].[CodProducto] ,
       [pcp].[ProdDescripcion] ,
       [pcp].[RecordID] ,
       [pcp].[PrecAplicaDesde] ,
       [pcp].[PrecAplicaHasta] ,
       [pcp].[BusquedaContinua] ,
       [pcp].[CantUn] ,
       [pcp].[CantDesde] ,
       [pcp].[CantHasta] ,
       [pcp].[Moneda] ,
       [pcp].[UnDePrecio] ,
       [pcp].[PrecioTotal] ,
       [pcp].[status]
	FROM [dbo].[PolComPrecios] [pcp] 
	WHERE 
		(@full = 1 and [pcp].status = 0)
		OR
		(@full = 0 AND [pcp].stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_producto_lote]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_producto_lote] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN
	
	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END
	ELSE
	BEGIN
	SELECT [CodProducto], [Lote], [FechaVencimiento], [status]
	FROM ProductoLote
		
	END
END



GO
/****** Object:  StoredProcedure [dbo].[gen_productoHabilitacion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_productoHabilitacion] 
	(
  	  @UserID INTEGER,  
	  @LastStamp BINARY(8),  
	  @Stamp BINARY(8),  
	  @full BIT  
	)
 AS  
BEGIN
	IF ((select coddevice from _net_user where userid = @userid) <> 3)
		RETURN
  
	SELECT 
		CodProducto, 
		nivelNecesario,
		status

	FROM [productoHabilitacion]
	WHERE
		(@full = 1 AND [status] =0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
		
			
END

GO
/****** Object:  StoredProcedure [dbo].[gen_reci_aplica]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_reci_aplica] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (@FULL=0 OR 1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())
	
	
		
	SELECT ra.codInstalacion,	ra.codrecibo, ra.codCliente,	ra.compro_tipo,	ra.sucur, ra.numero_compro,	ra.saldo_anterior,	ra.saldo,	ra.descuento1_porc,	ra.status,	1 as exported,	ra.importecobrado,	ra.descuento2_valor	
	FROM Reci_aplica ra
	inner join recibo r on r.codInstalacion = ra.codInstalacion and r.codrecibo = ra.codrecibo
	WHERE 
		r.codInstalacion = @userid AND
		r.dates > @fromdate		 AND
		(
		(@full = 1 and r.status = 0)
		OR
		(@full = 0 AND r.stamp BETWEEN @LastStamp and @Stamp)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_reci_Valor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_reci_Valor] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (@FULL=0 OR 1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())
	
	
	SELECT rv.codInstalacion,rv.codrecibo,	rv.codDetalle,	rv.valo_tipo, rv.valor_codi, rv.valor_fecha, rv.valor_numero, rv.valor_Banco, rv.valor_Importe, rv.status,1 as  exported
	FROM Reci_Valor rv
	inner join recibo r on r.codInstalacion = rv.codInstalacion and r.codrecibo = rv.codrecibo
	WHERE 
		r.codInstalacion = @userid AND
		r.dates > @fromdate		 AND
		(
		(@full = 1 and r.status = 0)
		OR
		(@full = 0 AND r.stamp BETWEEN @LastStamp and @Stamp)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_recibo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_recibo] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	


	IF (@FULL=0 OR 1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())
	
	
	SELECT codInstalacion,	codRecibo,	codVendedor,dates,fechaAlta,status, 1 as exported,codCliente,totalValor,totalDocumento,balance,
		descPorciento,
		descValor 
		
	FROM Recibo
	WHERE 
		codInstalacion = @userid AND
		dates > @fromdate		 AND
		(
		(@full = 1 and status = 0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_rendicion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[gen_rendicion]   
@UserID INTEGER,  
@LastStamp BINARY(8),  
@Stamp BINARY(8),  
@full BIT  
 AS  
BEGIN  
  
 IF (@FULL=0 OR 1 = (select coddevice from _net_user where userid = @userid))  
 BEGIN  
  RETURN  
 END  
  
 DECLARE @fromDate datetime  
 SET @fromDate = dbo.GetOrderDateFrom(getdate())  
   
   
   
 SELECT  
  codInstalacion,  
  codRendicion,  
  codVendedor,  
  dates,  
  --totalValores,  
  --cantRecibos,  
  status,  
  1 as exported
    
 FROM Rendicion  
 WHERE   
  codInstalacion = @userid AND  
  dates > @fromdate   AND  
  (  
  (@full = 1 and status = 0)  
  OR  
  (@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)  
  )  
END  
GO
/****** Object:  StoredProcedure [dbo].[gen_rendicion_recibo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [dbo].[gen_rendicion_recibo] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (@FULL=0 OR 1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())
	
	
	
	SELECT
		rr.codInstalacion,
		rr.codRecibo,
		rr.codRendicion,
		rr.status,
		1 as exported
	FROM Rendicion_Recibo rr
	INNER JOIN Rendicion r on r.codInstalacion = rr.codInstalacion and r.codRendicion = rr.codRendicion
	WHERE 
		r.codInstalacion = @userid AND
		r.dates > @fromdate		 AND
		(
		(@full = 1 and r.status = 0)
		OR
		(@full = 0 AND r.stamp BETWEEN @LastStamp and @Stamp)
		)
END

GO
/****** Object:  StoredProcedure [dbo].[gen_rendicion_valor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[gen_rendicion_valor] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (@FULL=0 OR 1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END

	DECLARE @fromDate datetime
	SET @fromDate = dbo.GetOrderDateFrom(getdate())
	
	
	
	SELECT
		rv.codInstalacion,
		rv.codRendicion,
		rv.codDetalle,
		rv.rendido,
		rv.codRecibo,
		1 as exported,
		rv.status
	FROM Rendicion_Valor rv
	INNER JOIN Rendicion r on r.codInstalacion = rv.codInstalacion and r.codRendicion = rv.codRendicion
	WHERE 
		r.codInstalacion = @userid AND
		r.dates > @fromdate		 AND
		(
		(@full = 1 and r.status = 0)
		OR
		(@full = 0 AND r.stamp BETWEEN @LastStamp and @Stamp)
		)
END

GO
/****** Object:  StoredProcedure [dbo].[gen_tipoDeAccion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_tipoDeAccion] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END
	
	
			
	SELECT codTipoAccion, descripcion, status
	FROM TipoDeAccion 
	WHERE 
		(@full = 1 and status = 0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_tipoValor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[gen_tipoValor] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END
	
	
			
	SELECT valo_tipo, descripcion, status
	FROM TipoValor 
	WHERE 
		(@full = 1 and status = 0)
		OR
		(@full = 0 AND stamp BETWEEN @LastStamp and @Stamp)
END
GO
/****** Object:  StoredProcedure [dbo].[gen_valor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [dbo].[gen_valor] 
@UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
BEGIN

	IF (1 = (select coddevice from _net_user where userid = @userid))
	BEGIN
		RETURN
	END
	
	ELSE
	BEGIN 
	IF EXISTS (SELECT * FROM Valor  WHERE (stamp between @lastStamp AND @stamp AND @full = 0) OR @full = 1 )
		
	SELECT valor_codi,	valo_tipo,	[dbo].[ClearCharacters](descripcion) AS descripcion, validate, status
	FROM Valor 
	WHERE 
		status = 0
	END 
END
GO
/****** Object:  StoredProcedure [dbo].[INF_ENVIO_CORREO_GUA]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE procedure [dbo].[INF_ENVIO_CORREO_GUA] 
AS

SET LANGUAGE spanish
DECLARE @tableHTML  NVARCHAR(MAX)   
declare @fecha_desde datetime
declare @fecha_hasta datetime
declare @fecha_actual datetime
declare @mes as int
declare @ano as int
declare @dia as int
declare @vendedor as nvarchar(30)
declare @nombre as nvarchar(100)
declare @mail as nvarchar(100)
declare @contador as int
-- codigo de instalacion del usuario de NetOrder para guatemala
declare @instalacion as int = 502
declare @vendedorPais as nvarchar(10) = 'VVMGT'


set @fecha_actual = GETDATE()
set @mes = MONTH(@fecha_actual)
set @ano = YEAR(@fecha_actual)
set @dia = DAY(@fecha_actual)

select @fecha_desde = convert(datetime,convert(varchar(12), dateadd(day,-1,getdate()),103) + ' 00:00:00')
SELECT @fecha_hasta = getdate() 


declare VENDEDORES cursor GLOBAL for
	select	id,
			FirstName + ' ' + LastName as nombre,
			mail
	from	[dbo].[User]
	where	IsActive = 1

OPEN VENDEDORES 
FETCH VENDEDORES INTO @vendedor, @nombre, @mail

WHILE(@@fetch_status=0)
BEGIN

PRINT @vendedor
PRINT @nombre
PRINT @mail

set @contador = 0
set @tableHTML = ''


set  @tableHTML = '' +  

   
N'<html>'+
N'<head>'+
N'<style type="text/css">table{border: solid 1px;border-collapse:collapse;}.izq{text-align:left}th{text-align:"center";  background:"#808080"; color:"#ffffff";} 
</style>' +
N'</head>'+
N'<body>'+
N'<div>Estimado <strong> '+@nombre+' </strong> estos son los pedidos de sus clientes del dia de hoy y el estado de los mismos </div><br><br>'	 

 SET @tableHTML = @TableHTML +      
  N'<table class="table table-responsive table-striped" width="100%" border="1" cellpadding="0" bgcolor= "powderblue" cellspacing="1" style="border-collapse">' +      
  N'<tr><th><font face=''Verdana, Arial'' color =''black''>FECHA</font></th>'+      
  N'<th><font face=''Verdana, Arial'' color =''black''>PEDIDO</font></th>'+      
  N'<th><font face=''Verdana, Arial'' color =''black''>NO.</font></th>'+      
  N'<th><font face=''Verdana, Arial'' color=''black''>CODIGO</FONT></TH>'+      
  N'<th><font face=''Verdana, Arial'' color=''black''>CLIENTE</FONT></TH>'+ 
  N'<th><font face=''Verdana, Arial'' color=''black''>NO.FACTURAS</FONT></TH>'+ 
  N'<th><font face=''Verdana, Arial'' color=''black''>VENDEDOR</FONT></TH>'+ 
  N'<th><font face=''Verdana, Arial'' color=''black''>USUARIO PEDIDO</FONT></TH>'+ 
  N'<th><font face=''Verdana, Arial'' color=''black''>ESTADO PEDIDO</FONT></TH>'+ 
  N'<th><font face=''Verdana, Arial'' color=''black''>TOTAL PROD.</FONT></TH>'+ 
  N'<th><font face=''Verdana, Arial'' color=''black''>ESTADO X PROD.</FONT></TH>'+  
  CAST ( (   

select 
td = convert(varchar,pc.fecha_alta,113),'',
td = pc.Pedi_codi,'',
td = pc.pedi_nume,'',
td = pc.cliente,'',
td = (select v.nombre from [LETGUA].[SACGUALET].dbo.clientes v where pc.cliente = v.codi),'',
td = isnull((select   ''+factu_codi + '-' + convert(varchar,factu_nume)+', '  from [LETGUA].[SACGUALET].dbo.factu_cabe with(nolock) where pedi_codi = pc.Pedi_codi and pedi_nume = pc.pedi_nume FOR XML PATH ('')),''),'',
td = (select v.nombre from [LETGUA].[SACGUALET].dbo.vendedores v where pc.vende = v.codi),'',
td = case (select u.name from [LETGUA].[SACGUALET].dbo.sysusers u where u.uid = pc.usua_id_alta) when 'dbo' THEN 'Tableta' else (select u.name from [LETGUA].[SACGUALET].dbo.sysusers u where u.uid = pc.usua_id_alta) end,'',
td = 	(
	 case when pc.esta = 'F' then 'Facturado' else  
	 (
	  case when pc.esta = 'C' then 'Cerrado' else
	   (
	    case when pc.esta = 'I' then 'Ingresado' else
	     (
	      case when pc.esta = 'M' then 'Comprometido' else
 	       (
	         case when pc.esta = 'P' then 'Pendiente' else  
	          (
	           case when pc.esta = 'S' then 'Suspendido' else 'Sin' 
	           end) 
	         end) 
	      end)
	    end)
	  end)
	end),'',
	td = (select COUNT(linea_nume)
			from [LETGUA].[SACGUALET].dbo.pedi_items with(nolock)
			where	pedi_nume = pc.pedi_nume
			and		pedi_codi = pc.Pedi_codi
			and		sucur = pc.sucur),'',
	td = (select convert(varchar(3),COUNT(esta))+' '+ CASE esta WHEN 'A' THEN 'Anulado' WHEN 'C' THEN 'Facturado' WHEN 'I' then 'Ingresado' when 'M' then 'Comprometido' when 'P' then 'Pendiente' END +','  
		from [LETGUA].[SACGUALET].dbo.pedi_items with(nolock)
		where	pedi_nume = pc.pedi_nume
		and		pedi_codi = pc.Pedi_codi
		and		sucur = pc.sucur
		GROUP BY esta
		FOR XML PATH ('')),''
	
from 
	[LETGUA].[SACGUALET].dbo.pedi_cabe pc with(nolock)
right join (
select	distinct pedi_Codigo, pedi_Numero
from	[LETGUA].[SACGUALET].dbo.PedidosImportados
where	cod_instalacion = @instalacion
and		cod_pedido in (		select CodPedido from Pedido
							where CodInstalacion = @instalacion
							and		onlineUserid = @vendedor
							)
) pp
on	pc.pedi_codi = pp.pedi_Codigo
and pc.pedi_nume = pp.pedi_Numero
	
where
	pc.fecha_alta between @fecha_desde and @fecha_hasta

and (select u.name from [LETGUA].[SACGUALET].dbo.sysusers u where u.uid = pc.usua_id_alta) = 'dbo'
and	pc.vende = @vendedorPais
order by pc.fecha_alta desc

 FOR XML PATH('tr'), ELEMENTS      
    ) AS NVARCHAR(MAX) ) +      
    N'</table>' +
N'<body>'+
N'<html>';

	set @tableHTML = REPLACE( @tableHTML,'<td>Facturado</td>','<td bgcolor="forestgreen">Facturado</td>')
	set @tableHTML = REPLACE( @tableHTML,'<td>Cerrado</td>','<td bgcolor="lightcoral">Cerrado</td>')
	set @tableHTML = REPLACE( @tableHTML,'<td>Suspendido</td>','<td bgcolor="orange">Suspendido</td>')
	set @tableHTML = REPLACE( @tableHTML,'<td>Comprometido</td>','<td bgcolor="sandybrown">Comprometido</td>')
	set @tableHTML = REPLACE( @tableHTML,'<td>Pendiente</td>','<td bgcolor="royalblue">Pendiente</td>')
	set @tableHTML = REPLACE( @tableHTML,'<td>Ingresado</td>','<td bgcolor="lavender">Ingresado</td>')

	WAITFOR DELAY '00:00:04'

	select	@contador = count(codpedido) 
	from	pedido
	where	CodInstalacion = @instalacion
	and		onlineUserid = @vendedor
	and		dates between @fecha_desde and @fecha_hasta

	if @contador >0
		begin
		 EXEC msdb.dbo.sp_send_dbmail    
		  @profile_name = 'Notificacion' ,        
		  @recipients = @mail,
		  @blind_copy_recipients = 'cspinelli@leterago.com.gt; bchilin@leterago.com.gt',
		  @subject = 'PEDIDOS DEL DIA VISITA',      
		  @importance = 'High',      
		  @body = @tableHTML,      
		  @body_format = 'HTML'; 
		 end 

FETCH VENDEDORES into @vendedor, @nombre, @mail
END

CLOSE VENDEDORES
DEALLOCATE VENDEDORES

GO
/****** Object:  StoredProcedure [dbo].[net_pedidoExporUpdate]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [dbo].[net_pedidoExporUpdate](@codPedido INT, @codinstalacion INT) AS
BEGIN
	DECLARE @comments VARCHAR(500) = ''
	DECLARE @success BIT = 0
	IF NOT EXISTS(SELECT 1 FROM pedido where CodPedido = @codPedido AND CodInstalacion = @codinstalacion)
	BEGIN
		SET @comments =  'PEDIDO INEXISTENTE' 
		SET @success = 0
	END
	ELSE
	BEGIN
		IF EXISTS(SELECT 1 FROM pedido where CodPedido = @codPedido AND CodInstalacion = @codinstalacion and exported = 1)
		BEGIN
			SET @comments =  'PEDIDO REEXPORTADO' 
		END
		ELSE
		BEGIN
			SET @comments =  'OK' 
		END

		--marco el pedido exportado
		UPDATE pedido SET exported =1 WHERE CodInstalacion = @codinstalacion AND CodPedido = @codPedido
		DECLARE @rowCount INT = @@ROWCOUNT
		
		IF (@rowCount = 1)
		BEGIN
			SET @success = 1
		END

		IF (@rowCount = 0)
		BEGIN
			SET @success = 0
			SET @comments =  @comments + ', NO SE ENCONTRO PEDIDO A ACTUALIZAR COMO EXPORTADO' 
		END

		IF (@rowCount > 1)
		BEGIN
			SET @success = 1
			SET @comments =  @comments + ', WARNING: SE ENCONTRARON MAS DE UN PEDIDO A ACTUALIZAR COMO EXPORTADO: ' + str(@rowCount) 
		END
	END

	INSERT INTO pedidoExportLog(codPedido, codInstalacion, exportDate, comments, success)
	VALUES (@codPedido, @codinstalacion, GETDATE(), @comments, @success)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPBajaImage]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPBajaImage */
CREATE PROCEDURE [dbo].[Net_SPBajaImage] @CodFile INTEGER
 AS
UPDATE _Net_Images SET status = 1 WHERE @CodFile = CodFile AND status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPConfirmCP]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: NET_SPCONFIRMCP */
CREATE PROCEDURE [dbo].[Net_SPConfirmCP] @USERID INTEGER,
@FILEID VARCHAR(20),
@ERROR BIT = 0,
@ERROMESSAGE VARCHAR(8000) = ''
 AS
UPDATE _Net_ClientPack  SET status = (CASE @error WHEN 0 THEN 1 ELSE 2 END)
WHERE status = 0 AND UserID = @UserID AND FileID = @FileID
GO
/****** Object:  StoredProcedure [dbo].[Net_SPConfirmPack]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPCONFIRMPACK) */
CREATE PROCEDURE [dbo].[Net_SPConfirmPack] @USERID INTEGER,
@PACKNAME VARCHAR(20)
 AS
UPDATE _Net_GeneratedFile SET sent= 1 WHERE UserID = @UserID AND PackName = @PackName
GO
/****** Object:  StoredProcedure [dbo].[Net_SPDELAdminUsers]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPDELADMINUSERS) */
CREATE PROCEDURE [dbo].[Net_SPDELAdminUsers] @LOGINNAME VARCHAR(50)
 AS

DELETE _Net_AdminUser
where
    loginName = @loginName
GO
/****** Object:  StoredProcedure [dbo].[Net_SPDeleteUser]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPDeleteUser */
CREATE PROCEDURE [dbo].[Net_SPDeleteUser] @UserID INTEGER
 AS
	UPDATE _Net_User SET status = 1
	WHERE UserID = @UserID
GO
/****** Object:  StoredProcedure [dbo].[Net_SPDelSchTask]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPDELSCHTASK) */
CREATE PROCEDURE [dbo].[Net_SPDelSchTask] @CODTASK INTEGER
 AS
DELETE _Net_SchTask WHERE CodSched = @CodTask
GO
/****** Object:  StoredProcedure [dbo].[Net_SPExport]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE    PROCEDURE [dbo].[Net_SPExport]   
 AS  
SELECT [CodTable], [TableName], [FilePath], [ExportView], RAWstoredToExecute
FROM [_Net_SACDefinition]  
WHERE status = 0 and ExportView is not null  
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenBonific]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENBONIFIC) */
CREATE PROCEDURE [dbo].[Net_SPGenBonific] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

DECLARE @CodLaboratorio varchar(3)
DECLARE @CodCanal varchar(5)
DECLARE @CodCliente varchar(10)
DECLARE @device int
SET @CodCanal = ''

SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)
SELECT @CodCanal = CodCanal FROM Cliente where CodCliente = dbo.fc_CodCliente(@UserID)
SELECT @CodCliente = dbo.fc_CodCliente(@UserID)
SET    @device  = (select coddevice from _net_user where userid = @userid)

CREATE TABLE #tmp(codproducto varchar(50) collate database_default  PRIMARY KEY)

if ((SELECT COUNT(*) FROM dbo.fc_getGrupoLab(@userid)) = 0)
	BEGIN
		INSERT INTO #tmp(CodProducto)
		select CodProducto  from Producto where
		(
		  (@CodLaboratorio <> '-1' AND (CodLab = @CodLaboratorio OR CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		  OR
		  (@CodLaboratorio = '-1')
		  ) AND
		  (@CodCliente = '-1' OR Muestra = Muestra)
	END
	ELSE
	BEGIN
		INSERT INTO #tmp(CodProducto)
		select CodProducto
		from
			Producto
			INNER JOIN dbo.fc_getGrupoLab(@userid) grupos ON grupos.codlab = Producto.codlab COLLATE database_default
		where
		(
		  (@CodLaboratorio <> '-1' AND (Producto.CodLab = @CodLaboratorio OR Producto.CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		  OR
		  (@CodLaboratorio = '-1')
		  ) AND
		  (@CodCliente = '-1' OR Muestra = Muestra)

	END


IF @full = 1
BEGIN
 SELECT [CodBonificacion], [CodProducto], NULL AS [CodCliente], [CantReq], [CantBon], [Porc], [Nego], [Mostrar], [CodCanal], status
 FROM [Bonificacion]
 WHERE status = 0 AND
  (
  NOT EXISTS(SELECT * FROM #tmp) OR
  CodProducto IN (SELECT * FROM #tmp)
  ) AND
  (@CodCanal = '' OR CodCanal = @CodCanal OR CodCanal is null) --AND
  --(@CodCliente = '-1' OR CodCliente is null OR CodCliente = @CodCliente)
  OR
  (@UserID = -1)
END
ELSE
BEGIN
 if (@device = 1)
 BEGIN
   SELECT [CodBonificacion], [CodProducto], NULL AS [CodCliente], [CantReq], [CantBon], [Porc], [Nego], [Mostrar], [CodCanal], status
   FROM [Bonificacion]
   WHERE stamp BETWEEN @LastStamp and @Stamp
   AND
    (
    NOT EXISTS(SELECT * FROM #tmp) OR
    CodProducto IN (SELECT * FROM #tmp)
    ) AND
    (@CodCanal = '' OR CodCanal = @CodCanal OR CodCanal is null)
 END
 ELSE
 BEGIN

   SELECT [CodBonificacion], [Bonificacion].[CodProducto] collate database_default [CodProducto], NULL AS [CodCliente], [CantReq], [CantBon], [Porc], [Nego], [Mostrar], [CodCanal], [status]
   FROM [Bonificacion]
		inner join    (
				SELECT DISTINCT [CodProducto]
				FROM [Bonificacion]
				WHERE stamp BETWEEN @LastStamp and @Stamp
				AND
				 (  NOT EXISTS(SELECT * FROM #tmp) OR   CodProducto IN (SELECT * FROM #tmp)  ) AND
				 (@CodCanal = '' OR CodCanal = @CodCanal collate database_default OR CodCanal is null)
			   ) pp on pp.codproducto = [Bonificacion].codproducto
   WHERE
   [status] = 0
   UNION ALL
   SELECT DISTINCT 'C-1', [CodProducto] collate database_default , NULL AS [CodCliente], '0','0', '0', '0', '0', '0', convert(bit, 1)
   FROM [Bonificacion]
   WHERE
	status = 1 AND
	[CodProducto] IN
   (
    SELECT DISTINCT [CodProducto]
    FROM [Bonificacion]
    WHERE stamp BETWEEN @LastStamp and @Stamp
    AND
     (
     NOT EXISTS(SELECT * FROM #tmp) OR
     CodProducto IN (SELECT * FROM #tmp)
     ) AND
     (@CodCanal = '' OR CodCanal = @CodCanal collate database_default  OR CodCanal is null)
   ) AND
   0=(SELECT COUNT(*) FROM [Bonificacion] b2 WHERE status = 0 AND stamp BETWEEN @LastStamp and @Stamp AND b2.codproducto = bonificacion.codProducto collate database_default )
 END
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[Net_SPGenCanal] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
DECLARE @CodLaboratorio varchar(3)
DECLARE @CodCliente varchar(20)
DECLARE @CodVendedor varchar(20)
DECLARE @isSuperisor BIT

SET    @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)
SET    @CodCliente = dbo.fc_CodCliente(@UserID)
SET	   @CodVendedor = dbo.fc_CodVendedor(@UserID)    
SET    @isSuperisor     = dbo.FC_ISSupervisor(@UserID)


IF @full = 1
BEGIN
	SELECT [CodCanal], [Descripcion], [ModiPrecio], [ModiCantBonif], [status], [dates], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion]
	FROM [Canal]
	WHERE status = 0 AND CodCanal IN (SELECT DISTINCT CodCanal FROM Cliente) AND
		(
		(@CodLaboratorio <> '-1')
		OR
		(@CodCliente <> '-1' AND CodCanal = (SELECT CodCanal FROM Cliente WHERE Cliente.CodCliente = @CodCliente))
		OR
		(@CodVendedor <> '-1' AND CodCanal IN (SELECT CodCanal FROM dbo.fc_GetVendedorCliente(@CodVendedor, 1)))
		OR (@isSuperisor = 1)
		)

END
ELSE
BEGIN

	SELECT [CodCanal], [Descripcion], [ModiPrecio], [ModiCantBonif], [status], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion]
	FROM [Canal]
	WHERE stamp BETWEEN @LastStamp and @Stamp AND CodCanal IN (SELECT DISTINCT CodCanal FROM Cliente) AND
		(
		(@CodLaboratorio <> '-1')
		OR
		(@CodCliente <> '-1' AND Canal.CodCanal = (SELECT CodCanal FROM Cliente WHERE Cliente.CodCliente = @CodCliente))
		OR
		(@CodVendedor <> '-1' AND Canal.CodCanal IN (SELECT CodCanal FROM dbo.fc_GetVendedorCliente(@CodVendedor, 1)))
		OR (@isSuperisor = 1) 
		)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenCliente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENCLIENTE) */
CREATE PROCEDURE [dbo].[Net_SPGenCliente] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

DECLARE @CodVendedor varchar(10)
DECLARE @CodCliente varchar(10)
DECLARE @CodLaboratorio varchar(3)
DECLARE @isSuperisor bit

SET    @CodVendedor		= dbo.fc_CodVendedor(@UserID)
SET    @CodCliente		= dbo.fc_CodCliente(@UserID)
SET    @CodLaboratorio  = dbo.fc_CodLaboratorio(@UserID)
SET    @isSuperisor     = dbo.FC_ISSupervisor(@UserID)

DECLARE @device int

SET @device  = (select coddevice from _net_user where userid = @userid)


IF @full = 1
BEGIN
 if (@device <> 1)
 BEGIN
 	IF (@CodVendedor <> '-1' AND @isSuperisor = 0)
	  SELECT c.[CodCliente], [dbo].[ClearCharacters](Nombre) AS Nombre, [dbo].[ClearCharacters](RazonSocial) AS RazonSocial, Nombre AS Propietario, isnull([dbo].[ClearCharacters](CalleNum) + ', ','') + isnull(Localidad,'') + isnull('(' + Provincia + ') ','')  + isnull(', Tel. '+Telefono,'') AS [DireccionEntrega], [CodCanal], [CodVendedor], isnull([telefono],'') as [telefono], [Sucursal], generico1, generico2, generico3, dates, cv.[status], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion], [c].[Mail]
	  FROM [Cliente] c
			INNER JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cv ON
				cv.CodCliente = c.CodCliente
		WHERE cv.STATUS =0
 	ELSE
	  SELECT [CodCliente],[dbo].[ClearCharacters](Nombre) AS Nombre, [dbo].[ClearCharacters](RazonSocial) AS RazonSocial, Nombre AS Propietario, isnull([dbo].[ClearCharacters](CalleNum) + ', ','') + isnull(Localidad,'') + isnull('(' + Provincia + ') ','')  + isnull(', Tel. '+Telefono,'') AS [DireccionEntrega], [CodCanal], [CodVendedor], isnull([telefono],'') as [telefono], [Sucursal], generico1, generico2, generico3, dates, [status], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion], [Mail]
	  FROM [Cliente]
	  WHERE status = 0 AND
	   (
	   (@CodVendedor <> '-1' AND CodVendedor = @CodVendedor) OR
	   (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR
	   (@CodLaboratorio <> '-1') OR
	   (@isSuperisor = 1 AND codVendedor IS NOT NULL) OR
	   (@UserID = -1) --Todos los registros, para Remoting Manager
	   )
 END
 ELSE
 BEGIN
  SELECT [CodCliente], [dbo].[ClearCharacters](Nombre) AS Nombre, [dbo].[ClearCharacters](RazonSocial) AS RazonSocial, Nombre AS Propietario, isnull([dbo].[ClearCharacters](CalleNum) + ', ','') + isnull(Localidad,'') + isnull('(' + Provincia + ') ','')  + isnull(', Tel. '+Telefono,'') AS [DireccionEntrega], [CodCanal], [CodVendedor], [Sucursal], [status], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion], [Mail]
  FROM [Cliente]
  WHERE status = 0 AND
   (
   (@CodVendedor <> '-1' AND CodVendedor = @CodVendedor) OR
   (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR
   (@CodLaboratorio <> '-1') OR
   (@isSuperisor = 1 AND codVendedor IS NOT NULL) OR
   (@UserID = -1) --Todos los registros, para Remoting Manager
   )
 END
END
ELSE
BEGIN
 if (@device <> 1)
 BEGIN
 	IF (@CodVendedor <> '-1' AND @isSuperisor = 0)
	  SELECT c.[CodCliente], [dbo].[ClearCharacters](Nombre) AS Nombre, [dbo].[ClearCharacters](RazonSocial) AS RazonSocial, Nombre AS Propietario, isnull([dbo].[ClearCharacters](CalleNum) + ', ','') + isnull(Localidad,'') + isnull('(' + Provincia + ') ','')  + isnull(', Tel. '+Telefono,'') AS [DireccionEntrega], [CodCanal], [CodVendedor], isnull([telefono],'') as [telefono], [Sucursal], generico1, generico2, generico3, dates, cv.[status], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion], [c].[Mail]
	  FROM [Cliente] c
			INNER JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 0) cv ON
				cv.CodCliente = c.CodCliente
	  WHERE
		cv.stamp BETWEEN @LastStamp and @Stamp
	ELSE
	  SELECT [CodCliente], [dbo].[ClearCharacters](Nombre) AS Nombre, [dbo].[ClearCharacters](RazonSocial) AS RazonSocial, Nombre AS Propietario, isnull([dbo].[ClearCharacters](CalleNum) + ', ','') + isnull(Localidad,'') + isnull('(' + Provincia + ') ','')  + isnull(', Tel. '+Telefono,'') AS [DireccionEntrega], [CodCanal], [CodVendedor], isnull([telefono],'') as  [telefono], [Sucursal], generico1, generico2, generico3, dates, [status], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion], [Mail]
	  FROM [Cliente]
	  WHERE stamp BETWEEN @LastStamp and @Stamp AND
	   (
	   (@CodVendedor <> '-1' AND CodVendedor = @CodVendedor) OR
	   (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR
	   (@CodLaboratorio <> '-1') OR
	   (@isSuperisor = 1 AND codVendedor IS NOT NULL) OR
	   (@UserID = -1) --Todos los registros, para Remoting Manager
	   )
 END
 ELSE
 BEGIN
  SELECT [CodCliente], [dbo].[ClearCharacters](Nombre) AS Nombre, [dbo].[ClearCharacters](RazonSocial) AS RazonSocial, Nombre AS Propietario, isnull([dbo].[ClearCharacters](CalleNum) + ', ','') + isnull(Localidad,'') + isnull('(' + Provincia + ') ','')  + isnull(', Tel. '+Telefono,'') AS [DireccionEntrega], [CodCanal], [CodVendedor], [Sucursal], [status], LOWER([Precio]) [Precio], LOWER([Descuento]) [Descuento], LOWER([Bonificacion]) [Bonificacion], [Mail]
  FROM [Cliente]
  WHERE stamp BETWEEN @LastStamp and @Stamp AND
   (
   (@CodVendedor <> '-1' AND CodVendedor = @CodVendedor) OR
   (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR
   (@CodLaboratorio <> '-1') OR
   (@isSuperisor = 1 AND codVendedor IS NOT NULL) OR
   (@UserID = -1) --Todos los registros, para Remoting Manager
   )
 END
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenClienteDireccion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENCLIENTEDIRECCION) */
CREATE PROCEDURE [dbo].[Net_SPGenClienteDireccion] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

DECLARE @CodVendedor varchar(10)
DECLARE @CodCliente varchar(10)
DECLARE @CodLaboratorio varchar(3)
DECLARE @isSuperisor bit

SET    @CodVendedor  = dbo.fc_CodVendedor(@UserID)
SET    @CodCliente  = dbo.fc_CodCliente(@UserID)
SET    @CodLaboratorio  = dbo.fc_CodLaboratorio(@UserID)
SET    @isSuperisor     = dbo.FC_ISSupervisor(@UserID)


IF @full = 1
BEGIN
  IF (@CodVendedor <> '-1' AND @isSuperisor = 0)
   SELECT c.CodCliente, codDireccion, [dbo].[ClearCharacters](direccion) as direccion, clienteDireccion.[status]
   FROM [Cliente] c
   INNER JOIN ClienteDireccion ON
    clienteDireccion.CodCliente = c.CodCliente
   INNER JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cv ON
    cv.CodCliente = c.CodCliente
	WHERE
		cv.status = 0 AND
		ClienteDireccion.status = 0

  ELSE
   SELECT cliente.CodCliente, codDireccion, [dbo].[ClearCharacters](direccion) as direccion, clienteDireccion.[status]
   FROM cliente
   INNER JOIN ClienteDireccion ON
    clienteDireccion.CodCliente = [cliente].CodCliente
   WHERE
  cliente.status   = 0 AND
  ClienteDireccion.status = 0 AND
    (
  (@CodVendedor <> '-1' AND CodVendedor = @CodVendedor) OR
  (@CodCliente <> '-1' AND cliente.CodCliente = @CodCliente) OR
  (@CodLaboratorio <> '-1') OR
  (@isSuperisor = 1 AND codVendedor IS NOT NULL)
    )
END
ELSE
BEGIN
  IF (@CodVendedor <> '-1' AND @isSuperisor = 0)
   SELECT c.CodCliente, codDireccion, [dbo].[ClearCharacters](direccion) as direccion, clienteDireccion.[status]
   FROM [Cliente] c
   INNER JOIN ClienteDireccion ON
    clienteDireccion.CodCliente = c.CodCliente
   INNER JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 0) cv ON
    cv.CodCliente = c.CodCliente
   WHERE
  cv.stamp BETWEEN @LastStamp and @Stamp OR clienteDireccion.stamp BETWEEN @LastStamp and @Stamp

  ELSE
   SELECT cliente.CodCliente, codDireccion, [dbo].[ClearCharacters](direccion) as direccion, clienteDireccion.[status]
   FROM cliente
   INNER JOIN clienteDireccion ON
    clienteDireccion.CodCliente = [cliente].CodCliente
   WHERE
    (cliente.stamp BETWEEN @LastStamp and @Stamp OR clienteDireccion.stamp BETWEEN @LastStamp and @Stamp )  AND
    (
    (@CodVendedor <> '-1' AND CodVendedor = @CodVendedor) OR
    (@CodCliente <> '-1' AND cliente.CodCliente = @CodCliente) OR
    (@CodLaboratorio <> '-1') OR
    (@isSuperisor = 1 AND codVendedor IS NOT NULL)
    )
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenConfig]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenConfig */
CREATE PROCEDURE [dbo].[Net_SPGenConfig] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS

	SELECT ColorFont, ColorBkgnd, BonificarPsico, ocultarColMuestra, logotipo, ImagendeFondo
	FROM Configuracion
	WHERE status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenDetalle */
CREATE PROCEDURE [dbo].[Net_SPGenDetalle] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS

if (dbo.fc_GetUserPlatform(@userID) = 1)
BEGIN
 if (@full = 1)
 BEGIN
  SELECT [CodPedido], [CodProducto], [Cantidad], [CantBonif], [PrecioLista], [PrecioVenta],  [Descuento], [status],[dates]
  FROM [PedidoDetalle]
  WHERE UserID = @UserID AND dates between GetDate()-90 AND GetDate()
 END
 RETURN
END

DECLARE @fromDate datetime

SET @fromDate = dbo.GetOrderDateFrom(getdate())

DECLARE @CodVendedor varchar(10)
SET  @CodVendedor = dbo.fc_CodVendedor(@UserID)

IF @full = 1
BEGIN
 SELECT pd.[CodPedido], [CodProducto], [Cantidad], [CantBonif], [PrecioLista], [PrecioVenta],  pd.[Descuento], pd.[status],pd.[dates], pd.[UserID] as CodInstalacion
 FROM [PedidoDetalle] pd
   INNER JOIN pedido p ON
   p.codPedido = pd.codPedido AND
   p.userId    = pd.userid
  LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON
   cliente.CodCliente  = p.codCliente 

 WHERE
  (pd.UserID = @UserID OR cliente.codCliente IS NOT NULL) AND p.dates > @fromdate-900
END
ELSE
BEGIN
 SELECT pd.[CodPedido], [CodProducto], [Cantidad], [CantBonif], [PrecioLista], [PrecioVenta],  pd.[Descuento], pd.[status],pd.[dates], pd.[UserID] as CodInstalacion
 FROM [PedidoDetalle] pd
   INNER JOIN pedido p ON
   p.codPedido = pd.codPedido AND
   p.userId    = pd.userid
  LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON
   cliente.CodCliente  = p.codCliente 

 WHERE
  (pd.UserID <> @UserID AND cliente.codCliente IS NOT NULL) AND
  p.dates > @fromdate AND
  (
    p.stamp between @LastStamp and @stamp or (cliente.CodCliente IS NOT NULL AND cliente.stamp between @LastStamp and @stamp)
  )

END
 /*-------------------------------------------------*/

GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenDocumento]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[Net_SPGenDocumento] @UserID INTEGER,  
@LastStamp BINARY(8),  
@Stamp BINARY(8),  
@full BIT  
 AS  
 
 SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
IF  (
		dbo.fc_GetUserPlatform(@userid) = 1 AND
		NOT EXISTS(SELECT TOP 1 userid FROM _Net_UserParameter nup WHERE userid = @UserID AND nup.ParamName = 'Cliente') 
		OR
	
		/*No envío documentos para tabletas de usuarios vendedores de laboratorios*/
		dbo.fc_GetUserPlatform(@userid) = 3 AND
		EXISTS(SELECT TOP 1 userid FROM _Net_UserParameter nup WHERE userid = @UserID AND nup.ParamName = 'Vendedor') and
		EXISTS(SELECT TOP 1 userid FROM _Net_UserParameter nup WHERE userid = @UserID AND nup.ParamName = 'GrupoLab' and paramValue<> 'GEF' and paramValue<> 'SA1') 
	) 
 BEGIN  
	RETURN
	 SELECT TOP 0 cliente, compro_tipo, venci_fecha, fecha_compro, sucur, compro_codi, importe, saldo, vende, numero_compro, status, nroFiscal
	 FROM Documento doc  
END  
  
ELSE  
BEGIN  
  
 DECLARE @CodVendedor varchar(10)  
 DECLARE @CodCliente varchar(10)  
 DECLARE @CodLaboratorio varchar(3)  
 DECLARE @isSuperisor bit      
  
 DECLARE @userCustomer TABLE ( customer varchar(10) collate database_default PRIMARY KEY)  
 DECLARE @userCustomerToGo TABLE ( customer varchar(10) collate database_default PRIMARY KEY)  
  
 SET    @CodVendedor  = dbo.fc_CodVendedor(@UserID)  
 SET    @CodCliente  = dbo.fc_CodCliente(@UserID)  
 SET    @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)  
 SET    @isSuperisor     = dbo.FC_ISSupervisor(@UserID)  
  
  
 IF (@CodVendedor<> '-1' AND @isSuperisor = 0)  
  BEGIN  
   INSERT INTO @userCustomer  
   SELECT [CodCliente]  
   FROM fc_GetVendedorCliente(@CodVendedor, 1)  
     
   INSERT INTO @userCustomerToGo  
   SELECT [CodCliente]  
   FROM fc_GetVendedorCliente(@CodVendedor, 0)  
   WHERE stamp BETWEEN @LastStamp and @Stamp   
  END  
 ELSE  
  BEGIN  
   INSERT INTO @userCustomer  
   SELECT [CodCliente]  
   FROM [Cliente]  
   WHERE status = 0 AND  
    (  
    (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR  
    (@CodLaboratorio <> '-1') OR  
    (@isSuperisor = 1 AND codVendedor IS NOT NULL) OR  
    (@UserID = -1) --Todos los registros, para Remoting Manager  
    )  
  
    INSERT INTO @userCustomerToGo  
    SELECT [CodCliente]  
    FROM [Cliente]  
    WHERE stamp BETWEEN @LastStamp and @Stamp AND  
     (  
     (@CodVendedor <> '-1' AND CodVendedor = @CodVendedor) OR  
     (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR  
     (@CodLaboratorio <> '-1') OR  
     (@isSuperisor = 1 AND codVendedor IS NOT NULL)  
     )  
     
  END  
  
   
   
 if (@isSuperisor = 0)
		BEGIN  
		 SELECT documento.cliente, compro_tipo, venci_fecha, fecha_compro, sucur, compro_codi, importe, saldo, ISNULL(vende,'') AS vende, numero_compro, STATUS, isnull(valorIVA,0) as valorIVA  , nroFiscal
		 FROM  
		  documento
		  INNER JOIN  
		  (  
		   SELECT DISTINCT doc.cliente  
		   FROM Documento doc  
			 INNER JOIN @userCustomer     uc   ON uc.customer   = doc.cliente  
			 LEFT  JOIN @userCustomerToGo uctg ON uctg.customer = doc.cliente  
		   WHERE  
			 (@full = 1 and status = 0) OR  
			 (  
			 @full = 0 AND  
			 (  
			  uctg.customer IS NOT NULL OR  
			  doc.stamp BETWEEN @LastStamp and @Stamp  
			 )  
			 )  
		  ) docToGO ON  
		   docToGO.cliente = Documento.cliente   
		 WHERE  
		  documento.[status] = 0  
		 UNION ALL
		 SELECT distinct ctg.customer, NULL, NULL, NULL, NULL, NULL, 0, 0, NULL, NULL, 1 as STATUS, 0 as valorIVA, documento.nroFiscal
		 FROM  
		  @userCustomer ctg
		  LEFT JOIN documento on
				documento.cliente = ctg.customer
				AND documento.[status] = 0 AND documento.vende IS NOT NULL				
		  LEFT JOIN documento d2  on
				d2.cliente = ctg.customer
				AND d2.[status] = 1
				AND d2.stamp BETWEEN @LastStamp and @Stamp 
				 AND d2.vende IS NOT NULL
		 WHERE  
			  @full = 0 AND
			  d2.cliente is not null AND
			  documento.cliente is null
		   
		END
	ELSE
	BEGIN
		 SELECT documento.cliente, compro_tipo, venci_fecha, fecha_compro, sucur, compro_codi, importe, saldo, ISNULL(vende,'') AS vende, numero_compro, documento.STATUS, isnull(valorIVA,0) as valorIVA, nroFiscal
		 FROM  
			documento
			INNER JOIN  cliente ON 
				cliente.codCliente = documento.cliente 
		   WHERE
			 (@full = 1 and documento.status = 0 and cliente.status = 0) OR  
			 (  @full = 0 AND  ( documento.stamp BETWEEN @LastStamp and @Stamp  ))
	END

	-- SELECT * FROM @USERCUSTOMER
END  

GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenDtoCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenDtoCanal */
CREATE PROCEDURE [dbo].[Net_SPGenDtoCanal] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
IF (dbo.fc_GetUserPlatform(@userid) <> 2)
BEGIN
	RETURN
END


IF @full = 1
BEGIN

	SELECT CodCanal, descuento, status
	FROM DescuentoCanal
	WHERE status = 0
END
ELSE
BEGIN
	SELECT CodCanal, descuento, status
	FROM DescuentoCanal
	WHERE stamp BETWEEN @LastStamp and @Stamp
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGeneration]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGeneration */
CREATE PROCEDURE [dbo].[Net_SPGeneration] 
 AS
SELECT [CodTable], [Procedure], [TableName], 'C:\Generation' as GeneratePath
FROM [_Net_GenerateDefinition]
WHERE status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenLaboratorio]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenLaboratorio */
CREATE PROCEDURE [dbo].[Net_SPGenLaboratorio] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
DECLARE @CodLaboratorio varchar(3)
SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)

IF @full = 1
BEGIN
	SELECT [CodLab], [Descripcion], [Orden], status
	FROM [Laboratorio]
	WHERE status = 0 AND
		(
		(@CodLaboratorio <> '-1' AND (CodLab = @CodLaboratorio OR CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		OR
		(@CodLaboratorio = '-1') OR
		(@UserID = -1)
		)
END
ELSE
BEGIN

	SELECT [CodLab], [Descripcion], [Orden], status
	FROM [Laboratorio]
	WHERE stamp BETWEEN @LastStamp and @Stamp AND
		(
		(@CodLaboratorio <> '-1' AND (CodLab = @CodLaboratorio OR CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		OR
		(@CodLaboratorio = '-1')
		)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenLtaPrecios]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENLTAPRECIOS) */
CREATE PROCEDURE [dbo].[Net_SPGenLtaPrecios] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

DECLARE @CodLaboratorio varchar(3)
DECLARE @CodCanal varchar(10)

SET @CodCanal = ''

SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)
SELECT @CodCanal = CodCanal FROM Cliente where CodCliente = dbo.fc_CodCliente(@UserID)

DECLARE @device int

SET @device  = (select coddevice from _net_user where userid = @userid)


SELECT CodProducto into #tmp from Producto
WHERE
 (CodLab = @CodLaboratorio OR CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio))

IF @full = 1
BEGIN
 if (@device = 1)
 BEGIN
  SELECT [CodCanal], [CodProducto], [Precio], status
  FROM [ListaPrecios]
  WHERE status = 0 AND
   (
   NOT EXISTS(SELECT * FROM #tmp) OR
   CodProducto IN (SELECT * FROM #tmp)
   OR @UserID = -1
   ) AND
   (@CodCanal = '' OR CodCanal = @CodCanal)
 END
 ELSE
 BEGIN
	IF ((SELECT COUNT(*) FROM dbo.fc_getGrupoLab(@userid)) = 0)
	BEGIN
		  SELECT [CodCanal], Producto.[CodProducto], [Precio], l.status, CodLab, Descripcion
		  FROM [ListaPrecios] l
			INNER JOIN producto ON
			producto.codProducto = l.codProducto
		  WHERE l.status = 0 AND
		   (
		   NOT EXISTS(SELECT * FROM #tmp) OR
		   l.CodProducto IN (SELECT * FROM #tmp)
		   OR @UserID = -1
		   ) AND
		   (@CodCanal = '' OR CodCanal = @CodCanal)
	END
	ELSE
	BEGIN
			SELECT [CodCanal], Producto.[CodProducto], [Precio], l.status, producto.CodLab, Descripcion
			FROM
				[ListaPrecios] l
				INNER JOIN producto ON producto.codProducto = l.codProducto
				INNER JOIN dbo.fc_getGrupoLab(@userid) grupos ON grupos.codlab = producto.codlab COLLATE database_default
		  WHERE l.status = 0 AND
		   (
		   NOT EXISTS(SELECT * FROM #tmp) OR
		   l.CodProducto IN (SELECT * FROM #tmp)
		   OR @UserID = -1
		   ) AND
		   (@CodCanal = '' OR CodCanal = @CodCanal)

	END
 END

END
ELSE
BEGIN
 IF (@device = 1)
 BEGIN
  SELECT [CodCanal], [CodProducto], [Precio], status
  FROM [ListaPrecios]
  WHERE stamp BETWEEN @LastStamp and @Stamp
  AND
   (
   NOT EXISTS(SELECT * FROM #tmp) OR
   CodProducto IN (SELECT * FROM #tmp)
   ) AND
   (@CodCanal = '' OR CodCanal = @CodCanal)
 END
 ELSE
 BEGIN
 		IF ((SELECT COUNT(*) FROM dbo.fc_getGrupoLab(@userid)) = 0)
	BEGIN

		  SELECT [CodCanal], producto.[CodProducto], [Precio], l.status, CodLab, Descripcion
		  FROM
			[ListaPrecios] l
			INNER JOIN producto on
				producto.codProducto = l.codProducto


		  WHERE
			l.CodProducto IN
			(
				SELECT l.CodProducto
				  FROM [ListaPrecios] l
					INNER JOIN producto ON
					producto.codProducto = l.codProducto
				  WHERE
				   (l.stamp BETWEEN @LastStamp and @Stamp OR producto.stamp BETWEEN @LastStamp and @Stamp) AND
				   (NOT EXISTS(SELECT * FROM #tmp) OR l.CodProducto IN (SELECT * FROM #tmp) OR @UserID = -1) AND
				   (@CodCanal = '' OR CodCanal = @CodCanal)
			)
			AND l.[status] = 0
	END
	ELSE
	BEGIN
			SELECT [CodCanal], producto.[CodProducto], [Precio], l.status, producto.CodLab, Descripcion
		  FROM
			[ListaPrecios] l
			INNER JOIN producto on
				producto.codProducto = l.codProducto
			INNER JOIN dbo.fc_getGrupoLab(@userid) grupos ON grupos.codlab = producto.codlab COLLATE database_default

		  WHERE
			l.CodProducto IN
			(
				SELECT l.CodProducto
				  FROM [ListaPrecios] l
					INNER JOIN producto ON
					producto.codProducto = l.codProducto
				  WHERE
				   (l.stamp BETWEEN @LastStamp and @Stamp OR producto.stamp BETWEEN @LastStamp and @Stamp) AND
				   (NOT EXISTS(SELECT * FROM #tmp) OR l.CodProducto IN (SELECT * FROM #tmp) OR @UserID = -1) AND
				   (@CodCanal = '' OR CodCanal = @CodCanal)
			)
			AND l.[status] = 0
	END
 END
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenNotifCob]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENNOTIFCOB) */
CREATE PROCEDURE [dbo].[Net_SPGenNotifCob] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

DECLARE @device   int
DECLARE @fromDate datetime

SET		@device   = (select coddevice from _net_user where userid = @userid)
SET		@fromDate = dbo.GetOrderDateFrom(getdate())

IF (@full = 0 OR @device = 1)
	RETURN

SELECT codInstalacion, codcliente, dbo.fc_formatSyncDate(fechahora) as fechahora, codVendedor, sucursal, cobradoEfectivo, cobradoCheque, cobradoChequeDiferido, cobradoOtros , nroRecibo, dbo.fc_formatSyncDate(dates) as dates, status, dbo.fc_formatSyncDate(fechaAlta) as fechaAlta, ( CASE WHEN @device = 3 THEN 2 ELSE 1 END) as Exported
FROM
	NotificacionCobranza
WHERE
	Status = 0			AND
	userid = @userID	AND
	fechaHora >= @fromDate
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenPedDetEst]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENPEDDETEST) */
CREATE PROCEDURE [dbo].[Net_SPGenPedDetEst] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

IF (dbo.fc_GetUserPlatform(@userid) = 1)
BEGIN
 RETURN
END

DECLARE @fromDate datetime

SET @fromDate = dbo.GetOrderDateFrom(getdate())


DECLARE @CodVendedor varchar(10)
DECLARE @CodCliente varchar(10)
DECLARE @CodLaboratorio varchar(3)

DECLARE @userCustomer TABLE ( customer varchar(10) collate database_default PRIMARY KEY )

SELECT @CodVendedor  = dbo.fc_CodVendedor(@UserID)
SELECT @CodCliente  = dbo.fc_CodCliente(@UserID)
SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)


IF (@CodVendedor <> '-1')
	INSERT INTO @userCustomer
	SELECT [CodCliente]
	FROM dbo.fc_GetVendedorCliente(@CodVendedor, 1)
ELSE
	INSERT INTO @userCustomer
	SELECT [CodCliente]
	FROM [Cliente]
	WHERE status = 0 AND
	 (
	 (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR
	 (@CodLaboratorio <> '-1') OR
	 (@UserID = -1) --Todos los registros, para Remoting Manager
	 )

SELECT pde.codPedido, pedido.codInstalacion as CodInstalacion, pde.codProducto, estado, pde.status
FROM PedidoDetalleEstado pde
  INNER JOIN Pedido ON (
		pedido.codPedido = pde.codPedido   AND
		pedido.codInstalacion = pde.UserID AND
		pedido.dates > @fromdate
					)
  INNER JOIN @userCustomer     uc   ON uc.customer   = pedido.codCliente

WHERE
     (@full = 1 and pde.status = 0) OR
     pde.stamp BETWEEN @LastStamp and @Stamp

/*-------------------------------------------------*/
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenPedEstado]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
  
/* Alter (NET_SPGENPEDESTADO) */  
CREATE PROCEDURE [dbo].[Net_SPGenPedEstado] @USERID INTEGER,  
@LASTSTAMP BINARY(8),  
@STAMP BINARY(8),  
@FULL BIT  
 AS  

IF (dbo.fc_GetUserPlatform(@userid) = 1)  
BEGIN  
 RETURN  
END  
  
  
DECLARE @CodVendedor varchar(10)  
DECLARE @CodCliente varchar(10)  
DECLARE @CodLaboratorio varchar(3)  
  
DECLARE @userCustomer TABLE ( customer varchar(10) collate database_default PRIMARY KEY)  
  
CREATE TABLE #orderStatus(  
  codPedido int, codInstalacion int, estado varchar(5)  collate database_default, status int  
  )  
  
SELECT @CodVendedor  = dbo.fc_CodVendedor(@UserID)  
SELECT @CodCliente  = dbo.fc_CodCliente(@UserID)  
SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)  
  
IF (@CodVendedor <> '-1')
	INSERT INTO @userCustomer
	SELECT [CodCliente]
	FROM dbo.fc_GetVendedorCliente(@CodVendedor, 1)
ELSE
	INSERT INTO @userCustomer
	SELECT [CodCliente]
	FROM [Cliente]
	WHERE status = 0 AND
	 (
	 (@CodCliente <> '-1' AND CodCliente = @CodCliente) OR
	 (@CodLaboratorio <> '-1') OR
	 (@UserID = -1) --Todos los registros, para Remoting Manager
	 )

  
  
DECLARE @fromDate datetime  
SET @fromDate = dbo.GetOrderDateFrom(getdate())  
  
INSERT INTO #orderStatus(codPedido, CodInstalacion, estado, status)  
SELECT DISTINCT pde.codPedido, pedido.CodInstalacion as CodInstalacion, null, pedido.status  
FROM PedidoDetalleEstado pde  
  INNER JOIN Pedido ON  
   pedido.codPedido = pde.codPedido   AND  
   pedido.codInstalacion = pde.UserID AND  
   pedido.dates > @fromdate  
  INNER JOIN @userCustomer     uc   ON uc.customer   = pedido.codCliente  
WHERE  
   (@full = 1 AND pde.status = 0) OR  
  (  
  @full = 0 AND  pde.stamp BETWEEN @LastStamp and @Stamp  
  )  
  
UPDATE #orderStatus SET estado = 'FC'  
FROM  
 PedidoDetalleEstado pde  
WHERE  
 pde.codPedido = #orderStatus.codpedido AND  
 pde.UserID  = #orderStatus.codInstalacion AND  
 pde.estado  = 'FC'  AND pde.status = 0  
  
  
UPDATE #orderStatus SET estado = 'FP'  
FROM  
 PedidoDetalleEstado pde  
WHERE  
 pde.codPedido  = #orderStatus.codpedido AND  
 pde.UserID  = #orderStatus.codInstalacion AND  
 pde.estado = 'FP'  AND pde.status = 0  
  
UPDATE #orderStatus SET estado = 'PE'  
FROM  
 PedidoDetalleEstado pde  
WHERE  
 pde.codPedido  = #orderStatus.codpedido AND  
 pde.UserID  = #orderStatus.codInstalacion AND  
 pde.estado = 'PE'  AND pde.status = 0  
  
UPDATE #orderStatus SET estado = 'NA'  
FROM  
 PedidoDetalleEstado pde  
WHERE  
 pde.codPedido  = #orderStatus.codpedido AND  
 pde.UserID  = #orderStatus.codInstalacion AND  
 pde.estado = 'NA'  AND pde.status = 0  
  
  
UPDATE #orderStatus SET estado = 'ND'  
FROM  
 PedidoDetalleEstado pde  
  
WHERE  
 pde.codPedido  = #orderStatus.codpedido AND  
 pde.UserID  = #orderStatus.codInstalacion AND  
 pde.estado  = 'ND'  AND pde.status = 0 AND  
 NOT EXISTS(SELECT TOP 1 pde.codpedido  
   FROM PedidoDetalleEstado pde2  
   WHERE  
    pde2.codPedido = pde.codPedido  AND  
    pde2.UserID    = pde.UserID  AND  
    pde2.estado    <> 'ND')  
  
SELECT CodPedido, CodInstalacion, ISNULL(estado, 'NA') as estado , status  
FROM #orderStatus  
  
DROP TABLE #orderStatus  
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenPedido]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[Net_SPGenPedido] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

DECLARE @device   int
DECLARE @fromDate datetime

SET @fromDate = dbo.GetOrderDateFrom(getdate())



SET @device   = (select coddevice from _net_user where userid = @userid)

if (@device = 1)
BEGIN
 IF (@full = 1)
 BEGIN
  SELECT  [CodPedido], [CodInstalacion], [CodCliente], [CodVendedor], 1 as [exported], 0 as [status],[dates],
   ISNULL((SELECT SUM(PrecioVenta*Cantidad)

   FROM PedidoDetalle WHERE CodPedido = P.CodPedido AND UserID = P.UserID),0) AS TotalPedido,
   p.codDireccion,
   p.numeroOC,
   [P].[CodConjunto] AS [origen],
   P.CodDependiente AS CodDependiente,
   P.CodInstalacionDependiente AS CodInstalacionDependiente

  FROM [Pedido] P
  WHERE UserID = @UserID AND dates between GetDate()-900 AND GetDate()
 END
 RETURN
END

DECLARE @CodVendedor varchar(10)

SET @CodVendedor = dbo.fc_CodVendedor(@UserID)

IF @full = 1
BEGIN
 SELECT
  p.[CodPedido],
  p.[CodInstalacion],
  p.[CodCliente],
  p.[CodVendedor],
  (CASE WHEN @device = 3 THEN 2 ELSE 1 END)  as [exported],
  0 as [status],
  p.[dates],
   ISNULL(
   (SELECT SUM(PrecioVenta*Cantidad)
     FROM PedidoDetalle WHERE CodPedido = P.CodPedido AND UserID = P.UserID),0) AS TotalPedido,
  ISNULL(Descuento, 0) as Descuento,
   p.codDireccion,
   p.numeroOC,
   [P].[CodConjunto] AS [origen],
   P.CodDependiente AS CodDependiente,
   P.CodInstalacionDependiente AS CodInstalacionDependiente


 FROM [Pedido] P
	LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON
   cliente.CodCliente  = p.codCliente

 WHERE
  (UserID = @UserID OR cliente.codCliente IS NOT NULL) AND p.dates > @fromDate-900
END
ELSE
BEGIN
 SELECT
  p.[CodPedido],
  p.[CodInstalacion],
  p.[CodCliente],
  p.[CodVendedor],
  (CASE WHEN @device = 3 THEN 2 ELSE 1 END)  as [exported],
  0 as [status],
  p.[dates],
   ISNULL(
   (SELECT SUM(PrecioVenta*Cantidad)
     FROM PedidoDetalle WHERE CodPedido = P.CodPedido AND UserID = P.UserID),0) AS TotalPedido,
  ISNULL(Descuento, 0) as Descuento,
   p.codDireccion,
   p.numeroOC,
   [P].[CodConjunto] AS [origen],
   P.CodDependiente AS CodDependiente,
   P.CodInstalacionDependiente AS CodInstalacionDependiente

 FROM [Pedido] P
    LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON
	cliente.CodCliente  = p.codCliente

 WHERE
  (UserID <> @UserID AND cliente.codCliente IS NOT NULL) AND
  p.dates > @fromDate AND
  (
    p.stamp between @LastStamp and @stamp or (cliente.CodCliente IS NOT NULL AND cliente.stamp between @LastStamp and @stamp)
  )
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenPMCarga]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[Net_SPGenPMCarga] @UserID INTEGER,  
@LastStamp BINARY(8),  
@Stamp BINARY(8),  
@full BIT  
 AS  
  
DECLARE @device   int  
DECLARE @fromDate datetime  
  
SET @fromDate = dbo.GetOrderDateFrom(getdate())  
  
SET @device   = (select coddevice from _net_user where userid = @userid)  
  
if (@device = 1)  
BEGIN  
 IF (@full = 1)  
 BEGIN  
  SELECT  [CodCarga], [CodInstalacion], [CodCliente], [CodVendedor], 1 as [exported], 0 as [status],[fecha],  
   ISNULL((SELECT SUM(Precio*Cantidad)  
  
   FROM PM_CargaDetalle WHERE CodCarga = P.CodCarga AND UserID = P.UserID),0) AS TotalCarga  
 
     
  FROM [PM_Carga] P  
  WHERE UserID = @UserID AND fecha between GetDate()-90 AND GetDate()  
 END  
 RETURN  
END  
  
DECLARE @CodVendedor varchar(10)  
  
SET @CodVendedor = dbo.fc_CodVendedor(@UserID)  
  
IF @full = 1  
BEGIN  
 SELECT  
  p.[CodCarga],  
  p.[CodInstalacion],  
  p.[CodCliente],  
  p.[CodVendedor],  
  (CASE WHEN @device = 3 THEN 2 ELSE 1 END)  as [exported],  
  0 as [status],  
  p.[fecha],  
   ISNULL(  
   (SELECT SUM(Precio*Cantidad)  
     FROM PM_CargaDetalle WHERE CodCarga = P.CodCarga AND UserID = P.UserID),0) AS Totalcarga
    
 FROM [PM_Carga] P  
    LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON  
   cliente.CodCliente  = p.codCliente  
  
 WHERE  
  (UserID = @UserID OR cliente.codCliente IS NOT NULL) AND p.fecha > @fromDate  
END  
ELSE  
BEGIN  
 SELECT  
  p.[CodCarga],  
  p.[CodInstalacion],  
  p.[CodCliente],  
  p.[CodVendedor],  
  (CASE WHEN @device = 3 THEN 2 ELSE 1 END)  as [exported],  
  0 as [status],  
  p.[fecha],  
   ISNULL(  
   (SELECT SUM(Precio*Cantidad)  
     FROM PM_CargaDetalle WHERE CodCarga = P.CodCarga AND UserID = P.UserID),0) AS TotalCarga
 
 FROM [PM_Carga] P  
    LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON  
	cliente.CodCliente  = p.codCliente 
  
 WHERE  
  (UserID <> @UserID AND cliente.codCliente IS NOT NULL) AND  
  p.fecha > @fromDate AND  
  (  
    p.stamp between @LastStamp and @stamp or (cliente.CodCliente IS NOT NULL AND cliente.stamp between @LastStamp and @stamp)  
  )  
END  
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenPMCargaDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenDetalle */
CREATE PROCEDURE [dbo].[Net_SPGenPMCargaDetalle] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS

declare @platform int 
set @platform = dbo.fc_GetUserPlatform(@userID)
if (@platform = 1)
BEGIN
 if (@full = 1)
 BEGIN
  SELECT [CodCarga], [CodProducto], [Cantidad],[Precio], [CodComponente] [status],[fecha]
  FROM [PM_CargaDetalle]
  WHERE UserID = @UserID AND fecha between GetDate()-90 AND GetDate()
 END
 RETURN
END

DECLARE @fromDate datetime

SET @fromDate = dbo.GetOrderDateFrom(getdate())

DECLARE @CodVendedor varchar(10)
SET  @CodVendedor = dbo.fc_CodVendedor(@UserID)

IF @full = 1
BEGIN
 SELECT pd.[CodCarga], [CodProducto], [CodComponente], [Cantidad],[Precio], pd.[status],pd.[fecha], pd.[UserID] as CodInstalacion, (CASE WHEN @platform = 3 THEN 2 ELSE 1 END) as exported
 FROM [PM_CargaDetalle] pd
   INNER JOIN PM_Carga p ON
   p.codCarga = pd.codCarga AND
   p.userId    = pd.userid
  LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON
   cliente.CodCliente  = p.codCliente 

 WHERE
  (pd.UserID = @UserID OR cliente.codCliente IS NOT NULL) AND p.fecha > @fromdate
END
ELSE
BEGIN
 SELECT pd.[CodCarga], [CodProducto], [CodComponente], [Cantidad], [Precio], pd.[status],pd.[fecha], pd.[UserID] as CodInstalacion,  (CASE WHEN @platform = 3 THEN 2 ELSE 1 END) as exported
 FROM [PM_CargaDetalle] pd
   INNER JOIN PM_Carga p ON
   p.codCarga = pd.codCarga AND
   p.userId    = pd.userid
  LEFT JOIN dbo.fc_GetVendedorCliente(@CodVendedor, 1) cliente ON
   cliente.CodCliente  = p.codCliente 

 WHERE
  (pd.UserID <> @UserID AND cliente.codCliente IS NOT NULL) AND
  p.fecha > @fromdate AND
  (
    p.stamp between @LastStamp and @stamp or (cliente.CodCliente IS NOT NULL AND cliente.stamp between @LastStamp and @stamp)
  )

END
 /*-------------------------------------------------*/
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenPpioActivo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenPpioActivo */
CREATE PROCEDURE [dbo].[Net_SPGenPpioActivo] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
IF @full = 1
BEGIN

	SELECT CodPrincipioActivo, Descripcion, status
	FROM PrincipioActivo
	WHERE status = 0
END
ELSE
BEGIN
	SELECT CodPrincipioActivo, Descripcion, status
	FROM PrincipioActivo
	WHERE stamp BETWEEN @LastStamp and @Stamp
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenProducto]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENPRODUCTO) */
CREATE PROCEDURE [dbo].[Net_SPGenProducto] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS
DECLARE @CodLaboratorio varchar(3)
DECLARE @CodCliente varchar(20)

SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)

SELECT @CodCliente = dbo.fc_CodCliente(@UserID)

IF @full = 1
BEGIN
	if ((SELECT COUNT(*) FROM dbo.fc_getGrupoLab(@userid)) = 0)
	BEGIN
		 SELECT [CodProducto], [CodBar], [dbo].[ClearCharacters](descripcion) AS Descripcion, [CantMin], [CodLab], [CadenaFrio], [Psicotropico], [TasaIVA], [Muestra], [ExentoGravado], [CodVendedor], [CodPrincipioActivo], status, Grupo
		 FROM [Producto]
		 WHERE status = 0 AND
		  (
		  (@CodLaboratorio <> '-1' AND (CodLab = @CodLaboratorio OR CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		  OR
		  (@CodLaboratorio = '-1')
		  ) AND
		  (@CodCliente = '-1' OR Muestra = Muestra)
	END
	ELSE
	BEGIN
		 SELECT [CodProducto], [CodBar], [dbo].[ClearCharacters](descripcion) AS Descripcion, [CantMin], [Producto].[CodLab], [CadenaFrio], [Psicotropico], [TasaIVA], [Muestra], [ExentoGravado], [CodVendedor], [CodPrincipioActivo], status, Grupo
		 FROM	[Producto]
				INNER JOIN dbo.fc_getGrupoLab(@userid) grupos ON grupos.codlab = [Producto].codlab COLLATE database_default
		 WHERE status = 0 AND
		  (
		  (@CodLaboratorio <> '-1' AND ([Producto].CodLab = @CodLaboratorio OR [Producto].CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		  OR
		  (@CodLaboratorio = '-1')
		  ) AND
		  (@CodCliente = '-1' OR Muestra = Muestra)

	END

END
ELSE
BEGIN
  	if ((SELECT COUNT(*) FROM dbo.fc_getGrupoLab(@userid)) <> 0)
	BEGIN

		 SELECT [CodProducto], [CodBar], [dbo].[ClearCharacters](descripcion) AS Descripcion, [CantMin], [Producto].[CodLab], [CadenaFrio], [Psicotropico], [TasaIVA], [Muestra], [ExentoGravado], [CodVendedor], [CodPrincipioActivo] , status, Grupo
		 FROM
			[Producto]
			INNER JOIN dbo.fc_getGrupoLab(@userid) grupos ON grupos.codlab = [Producto].codlab COLLATE database_default
		 WHERE stamp BETWEEN @LastStamp and @Stamp AND
		  (
		  (@CodLaboratorio <> '-1' AND ([Producto].CodLab = @CodLaboratorio OR [Producto].CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		  OR
		  (@CodLaboratorio = '-1')
		  ) AND
		  (@CodCliente = '-1' OR Muestra = Muestra)
	END
	BEGIN

		 SELECT [CodProducto], [CodBar], [dbo].[ClearCharacters](descripcion) AS Descripcion, [CantMin], [CodLab], [CadenaFrio], [Psicotropico], [TasaIVA], [Muestra], [ExentoGravado], [CodVendedor], [CodPrincipioActivo] , status, Grupo
		 FROM [Producto]
		 WHERE stamp BETWEEN @LastStamp and @Stamp AND
		  (
		  (@CodLaboratorio <> '-1' AND (CodLab = @CodLaboratorio OR CodLab IN (SELECT CodLab FROM GrupoLaboratorio WHERE codgrupo = @CodLaboratorio)))
		  OR
		  (@CodLaboratorio = '-1')
		  ) AND
		  (@CodCliente = '-1' OR Muestra = Muestra)
	END
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenPromo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenPromo */
CREATE PROCEDURE [dbo].[Net_SPGenPromo] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS
IF @full = 1
BEGIN
	SELECT [CodFile], ni.[CodDevice], '_ami_' + replace(replace([FileName],'.jpg',''),'.gif','') as FileName, '_ami_' + replace(replace([FileName],'jpg',FileVersion),'gif',FileVersion) AS FileVersion, '' as [File]
	FROM [_Net_Images] ni
	INNER JOIN _Net_User u ON u.CodDevice = ni.CodDevice AND u.UserID = @UserID
	WHERE ni.status = 0
END
ELSE
BEGIN

	SELECT [CodFile], ni.[CodDevice], '_ami_' + replace(replace([FileName],'.jpg',''),'.gif','') as FileName, '_ami_' + replace(replace([FileName],'jpg',FileVersion),'gif',FileVersion) AS FileVersion, '' as [File]
	FROM [_Net_Images] ni
	INNER JOIN _Net_User u ON u.CodDevice = ni.CodDevice AND u.UserID = @UserID
	WHERE ni.stamp BETWEEN @LastStamp and @Stamp
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenUserParam]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[Net_SPGenUserParam] @UserID INTEGER,  
@LastStamp BINARY(8),  
@Stamp BINARY(8),  
@full BIT  
 AS  
declare @device int  
SET @device  = (select coddevice from _net_user where userid = @userid)  
declare @datasource int  
SET @datasource  = -10 * (select datasourceid from _net_user where userid = @userid)  
  
  
if (@device = 1)  
BEGIN  
 IF @full = 1  
 BEGIN  
  SELECT @UserID AS UserID, [ParamName], [ParamValue], status  
  FROM [_Net_UserParameter]  
  WHERE  
   status = 0 AND (UserID = @UserID OR UserID IN (-1, @datasource)) AND  
   ParamName NOT IN ('UserNextPack')  
  
  
 END  
 ELSE  
 BEGIN  
  
  SELECT @UserID AS UserID, [ParamName], [ParamValue], status  
  FROM [_Net_UserParameter]  
  WHERE stamp BETWEEN @LastStamp and @Stamp  
  AND (UserID = @UserID  OR (UserID in (-1,@datasource))) AND  
  ParamName NOT IN ('UserNextPack')  
 END  
END  
ELSE  
BEGIN  
 IF @full = 1  
 BEGIN  
  SELECT @UserID AS UserID, [ParamName], [ParamValue], status  
  FROM [_Net_UserParameter]  
  WHERE  
   status = 0 AND (UserID = @UserID OR UserID IN (-1, @datasource)) AND  
   ParamName NOT IN ('UserNextPack', 'KeyCode')  
  UNION  
  SELECT @UserID AS UserID, 'LastOrder', ISNULL(convert(VARCHAR(20), max(codPedido) + 25),'0'), 0  
  FROM pedido  
  WHERE userID = @UserID  
  UNION  
  SELECT @UserID AS UserID, 'LastRendicion', ISNULL(convert(VARCHAR(20), max(codRendicion) + 25),'0'), 0  
  FROM rendicion  
  WHERE codinstalacion = @UserID  
  UNION  
  SELECT @UserID AS UserID, 'LastReceipt', ISNULL(convert(VARCHAR(20), max(codrecibo) + 25),'0'), 0  
  FROM recibo
  WHERE codinstalacion = @UserID  
  UNION
  SELECT @UserID AS UserID, 'descuentoslibres', '1', 0 
 END  
 ELSE  
 BEGIN  
  
  SELECT @UserID AS UserID, [ParamName], [ParamValue], status  
  FROM [_Net_UserParameter]  
  WHERE stamp BETWEEN @LastStamp and @Stamp  
  AND (UserID = @UserID  OR (UserID IN (-1,@datasource))) AND  
  ParamName NOT IN ('UserNextPack','KeyCode')  
 END  
END  
  
/*-------------------------------------------------*/  
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenVendedor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGenVendedor */
CREATE PROCEDURE [dbo].[Net_SPGenVendedor] @UserID INTEGER,
@LastStamp BINARY(8),
@Stamp BINARY(8),
@full BIT
 AS

DECLARE @CodLaboratorio varchar(3)
DECLARE @CodVendedor varchar(20)

SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)
SELECT @CodVendedor = dbo.fc_CodVendedor(@UserID)

IF @full = 1
BEGIN

	SELECT [CodVendedor], [Nombre]
	FROM [Vendedor]
	WHERE status = 0 AND
		(
		(@CodLaboratorio != '-1' AND CodLab = @CodLaboratorio)
		OR
		(@CodVendedor != '-1' AND CodVendedor = @CodVendedor)
		)
END
ELSE
BEGIN
	SELECT [CodVendedor], [Nombre]
	FROM [Vendedor]
	WHERE stamp BETWEEN @LastStamp and @Stamp AND
		(
		(CodLab = @CodLaboratorio)
		OR
		(@CodVendedor != '-1' AND CodVendedor = @CodVendedor)
		)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGenVisita]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGENVISITA) */
CREATE PROCEDURE [dbo].[Net_SPGenVisita] @USERID INTEGER,
@LASTSTAMP BINARY(8),
@STAMP BINARY(8),
@FULL BIT
 AS

DECLARE @device   int
DECLARE @fromDate datetime

SET		@device   = (select coddevice from _net_user where userid = @userid)
SET		@fromDate = dbo.GetOrderDateFrom(getdate())

IF (@full = 0 OR @device = 1)
	RETURN

SELECT codInstalacion, codcliente, dbo.fc_formatSyncDate(fechahora) as fechahora, codVendedor, sucursal, tomoPedido, tomoCobranza, importePedido, importeCobrado, nroReciboCobrado, observaciones, dbo.fc_formatSyncDate(dates) as dates, status, dbo.fc_formatSyncDate(fechaAlta) as fechaAlta, 1 as Exported
FROM
	Visita
WHERE
	Status = 0			AND
	userid = @userID	AND
	fechaHora >= @fromDate
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetAdminUsers]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGETADMINUSERS) */
CREATE PROCEDURE [dbo].[Net_SPGetAdminUsers] @LOGINNAME VARCHAR(50) = null,
@PASSWORD VARCHAR(50) = null
 AS

SELECT	loginName, userName, userManager, password
FROM	_Net_AdminUser
WHERE
	@loginName IS NULL OR
	(
		loginName = @loginName AND
		password = @password
	)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetBonific]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetBonific */
CREATE PROCEDURE [dbo].[Net_SPGetBonific] @UserID INTEGER
 AS

DECLARE @CodLaboratorio varchar(3)
DECLARE @CodCanal varchar(5)
DECLARE @CodCliente varchar(10)

SET @CodCanal = ''

SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)
SELECT @CodCanal = CodCanal FROM Cliente WHERE CodCliente = dbo.fc_CodCliente(@UserID)
SELECT @CodCliente = dbo.fc_CodCliente(@UserID)

SELECT CodProducto INTO #tmpGetBonif FROM Producto WHERE CodLab = @CodLaboratorio

SELECT [CodBonificacion], B.[CodProducto], P.Descripcion,null as CodCliente, [CantReq], [CantBon], [Porc], [Nego], [Mostrar], [CodCanal], B.status
FROM [Bonificacion] B
INNER JOIN Producto P ON B.CodProducto = P.CodProducto
WHERE B.status = 0 AND
		(
		NOT EXISTS(SELECT * FROM #tmpGetBonif) OR
		B.CodProducto IN (SELECT * FROM #tmpGetBonif)
		) AND
		(@CodCanal = '' OR CodCanal = @CodCanal OR CodCanal is null) AND
		--(@CodCliente = '-1' OR CodCliente is null OR CodCliente = @CodCliente) OR
		(@UserID = -1)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[Net_SPGetCanal](@UserID int)
AS
DECLARE @CodVendedor varchar(10)
DECLARE @CodCliente varchar(10)

SELECT @CodVendedor = dbo.fc_CodVendedor(@UserID)
SELECT @CodCliente = dbo.fc_CodCliente(@UserID)

SELECT * 
FROM Canal
WHERE status = 0 AND
	(
	(@CodVendedor <> '-1' AND CodCanal in (SELECT CodCanal FROM Cliente WHERE CodVendedor = @CodVendedor)) OR
	(@CodCliente <> '-1' AND CodCanal in (SELECT CodCanal FROM Cliente WHERE CodCliente = @CodCliente)) OR 
	@UserID = -1
	)


GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetCliente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetCliente */
CREATE PROCEDURE [dbo].[Net_SPGetCliente] @UserID INTEGER
 AS
exec Net_SPGenCliente @UserID, 0, 0, 1
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetClientPaks]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGETCLIENTPAKS) */
CREATE PROCEDURE [dbo].[Net_SPGetClientPaks] 
 AS
Select _Net_ClientPack.*, _Net_User.dataSourceID, _Net_User.CodDevice

from
 _Net_ClientPack
 INNER JOIN _Net_User  ON
  _Net_User.UserID = _Net_ClientPack.UserID
where
 _Net_ClientPack.status = 0
ORDER BY dataSourceID
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetConfiguracion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetConfiguracion */
CREATE PROCEDURE [dbo].[Net_SPGetConfiguracion] 
 AS

SELECT Top 1* from Configuracion
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetDataSource]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetDataSource */
CREATE PROCEDURE [dbo].[Net_SPGetDataSource] @dataSourceID INTEGER
 AS

SELECT datasourceID, description, connectionString
FROM
 _net_dataSource
WHERE
 dataSourceID = @dataSourceID  OR @dataSourceID IS NULL
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetDescuentoCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetDescuentoCanal */
CREATE PROCEDURE [dbo].[Net_SPGetDescuentoCanal] 
 AS
SELECT canal.codCanal, descuento, canal.descripcion as descriCanal
FROM
	descuentoCanal
	INNER JOIN canal ON
		canal.codCanal = descuentoCanal.codCanal
where descuentoCanal.status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
/* Restore proc. body: Net_SPGetDetalle */
CREATE PROCEDURE [dbo].[Net_SPGetDetalle] @CodPedido INTEGER,
@UserID INTEGER
 AS
SELECT D.CodProducto,P.Descripcion, D.Cantidad, D.CantBonif, D.PrecioLista, D.PrecioVenta, D.Descuento, D.dates AS Date
FROM PedidoDetalle D
LEFT OUTER JOIN Producto P ON P.CodProducto = D.CodProducto
LEFT OUTER JOIN _Net_User U ON U.UserID = D.UserID
WHERE D.CodPedido = @CodPedido AND D.UserID = @UserID
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetDevolucionDetalle]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE  PROCEDURe  [dbo].[Net_SPGetDevolucionDetalle](@userid int, @coddevolucion int)
AS
SELECT producto.CodProducto, producto.Descripcion, devomotivos.descripcion as MotivoDevolucion, Cantidad, fraccion
FROM
	devoluciondetalle
	INNER JOIN producto on producto.codproducto = devoluciondetalle.codproducto
	INNER JOIN devomotivos on devomotivos.codMotivo = devoluciondetalle.codMotivo
where codinstalacion = @userid and coddevolucion = @coddevolucion
ORDER BY producto.Descripcion, devomotivos.descripcion



GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetDevoluciones]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[Net_SPGetDevoluciones](@userid int, @codCliente varchar(20),  @desde datetime, @hasta datetime) AS
  SELECT UserID, _net_user.name as UserName, CodDevolucion, cliente.nombre as CliNombre, vendedor.nombre as VenNombre, devolucion.dates as Date
  FROM
	Devolucion 
	 INNER JOIN _net_user on _net_user.userid = Devolucion.codinstalacion
	 INNER JOIN vendedor on vendedor.codvendedor = devolucion.codvendedor
	 INNER JOIN cliente on cliente.codcliente = devolucion.codcliente
  WHERE 
	(Devolucion.codinstalacion = @userid or @userid<=0)
        AND Devolucion.dates between @desde and @hasta
	AND (cliente.codcliente = @codCliente OR @codCliente = '')
ORDER BY devolucion.dates

GO
/****** Object:  StoredProcedure [dbo].[Net_SpGetGenerateDefinition]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[Net_SpGetGenerateDefinition]
AS
BEGIN
	DECLARE @PROC VARCHAR(100), @TABLE VARCHAR(100)

DECLARE @TMP TABLE (
    [PROCEDURE] VARCHAR(100) PRIMARY KEY,
    TABLENAME VARCHAR(100),
    DELETIONKEY VARCHAR(100) NULL,
	PRIMARYKEY VARCHAR (256) NULL
);

DECLARE @TMP2 TABLE (
	PRIMARYKEY VARCHAR (256) NULL
);


INSERT INTO @TMP ([PROCEDURE],TABLENAME,DELETIONKEY)
SELECT 
	[Procedure], 
	G.TableName, 
	C.deletionKey
FROM _Net_GenerateDefinition G
	LEFT JOIN _Net_CascadedeletionKey C 
ON G.TableName = C.tableName AND C.[status] = 'A'
WHERE G.[status] = 0 ORDER BY CodTable


DECLARE CUR CURSOR FOR
SELECT  [Procedure], TableName from @TMP

OPEN  CUR

FETCH NEXT FROM CUR INTO @PROC, @TABLE
WHILE @@FETCH_STATUS = 0
BEGIN
    
	DECLARE @PrimaryKey NVARCHAR(128);

	PRINT @TABLE 
	
	DELETE FROM @TMP2
		
	INSERT INTO @TMP2 EXEC Net_SPGetTableKey @TABLE

	UPDATE @TMP SET PRIMARYKEY = (SELECT TOP 1 PRIMARYKEY FROM @TMP2) WHERE [PROCEDURE] = @PROC
   
    FETCH NEXT FROM CUR INTO @PROC, @TABLE
END;

CLOSE CUR;
DEALLOCATE CUR;

SELECT * FROM  @TMP
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetGruposLaboratorios]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: NET_SPGETGRUPOSLABORATORIOS */
CREATE PROCEDURE [dbo].[Net_SPGetGruposLaboratorios] 
 as
BEGIN
	select distinct codgrupo from grupoLaboratorio WHERE grupoLaboratorio.status = 0
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetImages]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetImages */
CREATE PROCEDURE [dbo].[Net_SPGetImages] @CodFile INTEGER
 AS
SELECT * FROM _Net_Images
WHERE status = 0 AND
(@CodFile = -1 OR CodFile = @CodFile)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetInboxProcess]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[Net_SPGetInboxProcess] AS    
BEGIN    
 SELECT tableName, spToSelect, spToSave, spToSetProcessed FROM _net_inboxProcess order by [order]    
END

GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetLaboratorio]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetLaboratorio */
CREATE PROCEDURE [dbo].[Net_SPGetLaboratorio] @UserID INTEGER
 AS
exec Net_SPGenLaboratorio @UserID, 0, 0, 1
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetLog]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetLog */
CREATE PROCEDURE [dbo].[Net_SPGetLog] @From DATETIME,
@To DATETIME,
@Process INTEGER,
@Type INTEGER
 AS
SELECT *
FROM _net_log
WHERE 	dates BETWEEN @From AND @To AND
	(@Process = -1 OR @Process = Process) AND
	(@Type = -1 OR @Type = Type)
ORDER BY dates DESC
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetLtaPrecios]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetLtaPrecios */
CREATE PROCEDURE [dbo].[Net_SPGetLtaPrecios] @UserID INTEGER
 AS
exec Net_SPGenLtaPrecios @UserID, 0, 0, 1
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetPedidos]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGETPEDIDOS) */
CREATE PROCEDURE [dbo].[Net_SPGetPedidos] @USERID INTEGER,
@CODCLIENTE VARCHAR(20),
@ESTADO INTEGER,
@DESDE DATETIME,
@HASTA DATETIME
 AS

DECLARE @Status int
DECLARE @Exported int

SET @Status = 0
SET @Exported = 0

/*
<TODOS>
No Exportado
Exportado
Bloqueado
*/

IF @Estado = 0
BEGIN
	SELECT @Status = -1, @Exported =-1
END
IF @Estado = 1
BEGIN
	SELECT @Status = -1, @Exported =0
END
IF @Estado = 2
BEGIN
	SELECT @Status = -1, @Exported =1
END
IF @Estado = 3
BEGIN
	SELECT @Status = 1, @Exported =-1
END



SELECT 	U.UserID, U.Name UserName, P.CodPedido, C.Nombre AS CliNombre, C.CodCliente,
	isnull(V.Nombre,(SELECT Nombre FROM Vendedor WHERE CodVendedor = C.CodVendedor)) AS VenNombre,
	P.dates AS Date, P.status,
	ISNULL((CASE
	WHen P.descuento is null then
	(SELECT round(SUM(round(PrecioVenta*Cantidad * (1.00 - descuento/100),2)),2) FROM PedidoDetalle D
		WHERE D.CodPedido = P.CodPedido AND D.UserID = P.UserID)
	else
		(SELECT round(SUM(round(PrecioVenta*Cantidad * (1.00 - descuento/100),2)),2) FROM PedidoDetalle D
			WHERE D.CodPedido = P.CodPedido AND D.UserID = P.UserID)  * ((100.0 - P.descuento)/100.0)
	END),0)
	AS PrecioTotal,
	dbo.fc_GetPedStatus(P.status,P.exported) AS Estado, P.descuento
FROM Pedido P
LEFT OUTER JOIN Cliente C ON C.CodCliente = P.CodCliente
LEFT OUTER JOIN _Net_User U ON U.UserID = P.UserID
LEFT OUTER JOIN Vendedor V ON V.CodVendedor = P.CodVendedor
WHERE
	(P.UserID = @UserID OR @UserID = -1) AND
	(@Status = -1 OR @Status = P.status) AND
	(@Exported = -1 OR @Exported = P.Exported) AND
	(@CodCliente = '' OR P.CodCliente = @CodCliente) AND
	P.dates BETWEEN @Desde AND @Hasta
ORDER BY P.dates
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetPpioActivo]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetPpioActivo */
CREATE PROCEDURE [dbo].[Net_SPGetPpioActivo] @UserID INTEGER
 AS
exec Net_SPGenPpioActivo @UserID, 0, 0, 1
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetProcess]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetProcess */
CREATE PROCEDURE [dbo].[Net_SPGetProcess] 
 AS
SELECT * FROM _Net_schProcess
WHERE status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetProducto]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetProducto */
CREATE PROCEDURE [dbo].[Net_SPGetProducto] @UserID INTEGER,
@CodCanal VARCHAR(10)
 AS
DECLARE @CodLaboratorio varchar(3)
SELECT @CodLaboratorio = dbo.fc_CodLaboratorio(@UserID)

SELECT P.[CodProducto], [CodBar], [Descripcion], [CantMin], [CodLab], [CadenaFrio], [Psicotropico], [TasaIVA], [Muestra], [ExentoGravado], [CodVendedor], [CodPrincipioActivo], P.status, L.Precio
FROM [Producto] P
LEFT OUTER JOIN ListaPrecios L ON P.CodProducto = L.CodProducto AND L.CodCanal = @CodCanal
WHERE P.status = 0 AND
	(
	(@CodLaboratorio <> '-1' AND CodLab = @CodLaboratorio)
	OR
	(@CodLaboratorio = '-1')
	)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetPromocion]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetPromocion */
CREATE PROCEDURE [dbo].[Net_SPGetPromocion] @UserID INTEGER
 AS
exec Net_SPGenPromocion @UserID, 0, 0, 1
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetSchTask]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGETSCHTASK) */
CREATE PROCEDURE [dbo].[Net_SPGetSchTask] 
 AS

IF(Select count(*) From _Net_SchTask WHERE status = 0 AND dbo.fc_getTime(Getdate()) Between Desde AND Hasta AND ( (Recurs is null and DATEPART(day,LastProcess) <= DATEPART (day,getdate()-1)) OR(Recurs is not null and (DATEDIFF(minute,LastProcess,GetDate()) >= Recurs)))) > 0
BEGIN
	SELECT CodSched,[CodProcess], [Descripcion], [Desde], [Hasta], [SchType], [Recurs], [Param], [dates], [status], [LastProcess]
	FROM [_Net_SchTask]
	WHERE
	status = 0 AND
	dbo.fc_getTime(Getdate()) Between Desde AND Hasta AND
	(
		(Recurs is null and DATEPART(day,LastProcess) <= DATEPART (day,getdate()-1))
		OR
		(Recurs is not null and (DATEDIFF(minute,LastProcess,GetDate()) >= Recurs))
	)
END
ELSE
BEGIN
	SELECT top 0 CodSched,[CodProcess], [Descripcion], [Desde], [Hasta], [SchType], [Recurs], [Param], [dates], [status], [LastProcess]
	FROM [_Net_SchTask]
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetSchType]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetSchType */
CREATE PROCEDURE [dbo].[Net_SPGetSchType] 
 AS
SELECT * FROM _Net_SchType
WHERE status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetStamp]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetStamp */
CREATE PROCEDURE [dbo].[Net_SPGetStamp] 
 AS
select @@DBTS
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetTableKey]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [dbo].[Net_SPGetTableKey] @tableName VARCHAR(100)
 AS

DECLARE @keys varchar(500)
SET @keys =
(
CASE lower(@tableName)
		when 'listaprecios'				then 'CodCanal,CodProducto,'
		when 'pedidodetalle'			then 'CodPedido,CodProducto,'
		when 'pedidodetalleestado'		then 'CodPedido,CodInstalacion,CodProducto,'
		when 'pedidoestado'				then 'CodPedido,CodInstalacion,'
		when '_net_userparameter'	    then 'UserID,ParamName,'
		when 'documento'				then 'cliente,compro_tipo,Numero_compro,'
		when 'visita'					then 'codInstalacion,codCliente,fechaHora,'
		when 'notificacioncobranza'		then 'codInstalacion,codCliente,fechaHora,'
		when 'devolucionDetalle'		then 'codDevolucion,codInstalacion,'
		when 'mensajeMail'				then 'id,'
		when 'pedido'					then 'CodPedido,'
		when 'DESCUENTO_CLIENTE_PRODUCTO'							then 'ClienteID,ProductoCode,Descuento,'
		when 'DESCUENTO_CANAL_PRODUCTO'							then 'CodCanal,productoCode,Descuento,'
		when 'TipoValor'				then 'valo_tipo,'
		when 'Valor'					then 'valor_codi,valo_tipo,'
		when 'Recibo'					then 'codInstalacion,codRecibo,'
		when 'Reci_aplica'				then 'codInstalacion,codRecibo,codCliente,compro_tipo,numero_compro,'
		when 'Reci_Valor'				then 'codInstalacion,codRecibo,codDetalle,'
		when 'Rendicion'			    then 'codInstalacion,codRendicion,'
		when 'Rendicion_Recibo'			then 'codInstalacion,codRendicion,codRecibo,'
		when 'Rendicion_Valor'			then 'codInstalacion,codRendicion,codRecibo,codDetalle,'
		when 'Conjuntos'				then 'CodConjunto,'
		when 'ConjuntosVendedores'		then 'CodConjunto,TipoOperacion,EmplCod'
		when 'PolComBonifica'			then 'RecordID,'
		when 'PolComDescuento'			then 'RecordID,'
		when 'PolComPrecios'			then 'RecordID,'
		when 'dependiente'				then 'codDependiente,codCliente,codInstalacion,'
		when 'EnvioMail'				then 'CodEnvio,CodInstalacion,'
		else ''
	end
)

IF(@keys = '') 
BEGIN                   
                  SELECT 
                        @keys = @keys + c.name + ',' 
                  FROM sysindexkeys k
                  INNER JOIN syscolumns c ON c.id=k.id AND c.colid=k.colid
                  INNER JOIN sysindexes i ON i.id=k.id AND i.indid=k.indid
                  INNER JOIN sysobjects p ON i.name=p.name AND i.id=p.parent_obj AND
                  p.xtype='PK'
                  INNER JOIN sysobjects t ON i.id=t.id AND t.xtype='U'
                  WHERE p.parent_obj = 
                  (SELECT id FROM sysobjects WHERE name = @tableName)
END

SET @keys = left(@keys,len(@keys)-1) + '|'

SET @keys = @keys + ISNULL((SELECT deletionKey FROM _Net_CascadedeletionKey WHERE tableName = @tableName),'') 

SELECT @keys as keys

GO
/****** Object:  StoredProcedure [dbo].[NET_SPGetTasks]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPGETTASKS) */
CREATE PROCEDURE [dbo].[NET_SPGetTasks] 
 AS
SELECT [CodSched], S.[CodProcess], [Descripcion], [Desde], [Hasta], S.[SchType], [Recurs], [Param], LastProcess ,T.Description Type, P.Description Process
FROM [_Net_SchTask] S
INNER JOIN _Net_SchType T On S.SchType = T.SchType
INNER JOIN _Net_SchProcess P ON S.CodProcess = P.CodProcess
WHERE S.status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetUserFiles]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetUserFiles */
CREATE PROCEDURE [dbo].[Net_SPGetUserFiles] @UserID INTEGER
 AS
declare @device int
set     @device = (SELECT coddevice from _net_user where userid = @UserID)

create table #tmp
(
	CodFile		int,
	CodDevice	int,
	[FileName]	varchar(50),
	[FileVersion] varchar(50),
	[File]		image

)

if (@device = 1)
BEGIN
	INSERT INTO #tmp
	SELECT [CodFile], ca.[CodDevice], [FileName], [FileVersion], [File]
	FROM _Net_ClientApplication ca
	WHERE
		coddevice = @device and
		ca.status = 0

	INSERT INTO #tmp
	SELECT [CodFile], ni.[CodDevice], '_ami_' + replace(replace([FileName],'.jpg',''),'.gif',''), '_ami_' + replace(replace([FileName],'jpg',FileVersion),'gif',FileVersion) AS FileVersion, [File]
	FROM [_Net_Images] ni
	INNER JOIN _Net_User u ON u.CodDevice = ni.CodDevice AND u.UserID = @UserID
	WHERE ni.status = 0


	INSERT INTO #tmp
	select 369, 1, '_ami_Bkgnd' , '_ami_Bkgnd.'+ convert(varchar,DATALENGTH(ImagendeFondo)), ImagendeFondo
	from Configuracion

	INSERT INTO #tmp
	select 369, 1, '_ami_Logo' , '_ami_Logo.'+ convert(varchar,DATALENGTH(Logotipo)), Logotipo
	from Configuracion
END
ELSE
BEGIN
	INSERT INTO #tmp
	SELECT [CodFile], ca.[CodDevice], lower([FileName]), [FileVersion], [File]
	FROM _Net_ClientApplication ca
	WHERE
		coddevice = @device and
		ca.status = 0
END

SELECT * FROM #tmp
DROP TABLE #tmp
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetUserPack]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
/* Alter (NET_SPGETUSERPACK) */
CREATE PROCEDURE [dbo].[Net_SPGetUserPack] @USERID INTEGER
 AS
SELECT [UserID], [PackName], [Pack], [Length]
FROM _Net_GeneratedFile
WHERE UserID = @UserID AND sent = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetUserParam]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetUserParam */
CREATE PROCEDURE [dbo].[Net_SPGetUserParam] @UserID INTEGER
 AS
  SELECT _Net_UserParameter.UserID, _net_user.name as userName, [ParamName], [ParamValue]
  FROM	_Net_UserParameter
		left JOIN _net_user ON
			_net_user.userid = _Net_UserParameter.userID
  WHERE
		_Net_UserParameter.status = 0		     AND
		(
			(_net_user.userid IS NOT NULL AND _net_user.status = 0)
			OR
			_Net_UserParameter.userid < 0
		)
		AND
		(@userid = 0 OR _Net_UserParameter.userid = @userid)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetUsers]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: NET_SPGETUSERS */
CREATE PROCEDURE [dbo].[Net_SPGetUsers] @DATASOURCEID INTEGER
 AS
SELECT  u.UserID,
  u.name Descripcion,
  u.KeyCode,
  dbo.fc_GetUserSerial(KeyCode,GetDate()) Serial ,
  d.Description Device,
  t.description Type,
  u.CodDevice,
  u.CodType,
 (CASE  u.CodType
  WHEN 1 THEN (Select ParamValue from _Net_UserParameter Where UserID = u.UserID AND ParamName = 'Cliente')
  WHEN 2 THEN (Select ParamValue from _Net_UserParameter Where UserID = u.UserID AND ParamName = 'Vendedor')
  WHEN 3 THEN (Select ParamValue from _Net_UserParameter Where UserID = u.UserID AND ParamName = 'Laboratorio')
  WHEN 4 THEN (Select ParamValue from _Net_UserParameter Where UserID = u.UserID AND ParamName = 'Supervisor')
  WHEN 5 THEN (Select ParamValue from _Net_UserParameter Where UserID = u.UserID AND ParamName = 'VendedorInst')
 END) AS Codigo,
 ISNULL((CASE u.CodType
  WHEN 1 THEN (Select Nombre from Cliente, _Net_UserParameter Where CodCliente collate database_default  = ParamValue AND ParamName = 'Cliente' AND UserID = u.UserID)
  WHEN 2 THEN (Select Nombre from Vendedor, _Net_UserParameter Where CodVendedor collate database_default  = ParamValue AND ParamName = 'Vendedor' AND UserID = u.UserID)
  WHEN 3 THEN (Select Descripcion from Laboratorio, _Net_UserParameter Where CodLab collate database_default  = ParamValue AND ParamName = 'Laboratorio' AND UserID = u.UserID)
  WHEN 4 THEN (Select Nombre from Vendedor, _Net_UserParameter Where CodVendedor collate database_default  = ParamValue AND ParamName = 'Supervisor' AND UserID = u.UserID)
  WHEN 5 THEN (Select Nombre from Vendedor, _Net_UserParameter Where CodVendedor collate database_default  = ParamValue AND ParamName = 'VendedorInst' AND UserID = u.UserID)
 END),'Unknow') AS Nombre,
  active ,
  ISNULL((Select ParamValue from _Net_UserParameter Where UserID = u.UserID AND ParamName = 'GrupoLab'),'')  as GrupoLab
FROM _Net_user u
INNER JOIN _Net_ClientDevice d ON u.codDevice = d.CodDevice
INNER JOIN _Net_UserType t ON u.CodType = t.CodType
WHERE
 u.status = 0 and
 (dataSourceID = @dataSourceID OR dataSourceID IS NULL AND @dataSourceID IS NULL)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPGetVendedor]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPGetVendedor */
CREATE PROCEDURE [dbo].[Net_SPGetVendedor] 
 AS
SELECT * FROM Vendedor WHERE status = 0
GO
/****** Object:  StoredProcedure [dbo].[Net_SPImportHeader]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[Net_SPImportHeader]     
 AS    
SELECT [CodTable], [TableName], [FilePath],RAWstoredToExecute  
FROM [_Net_SACDefinition]    
WHERE status = 0 and ExportView is null 
GO
/****** Object:  StoredProcedure [dbo].[Net_SPImportItem]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPImportItem */
CREATE PROCEDURE [dbo].[Net_SPImportItem] 
 AS

SELECT CodTable, name ColumnName, colorder - 1 ColumnOrder , Convert(bit,(CASE WHEN isnullable = 1 THEN 0 ELSE 1 END)) isKey
FROM syscolumns sc
INNER JOIN
	(SELECT id, ni.CodTable
	FROM sysobjects so
	INNER JOIN _Net_SACDefinition ni on so.[name] = ni.[TableName] and ni.status = 0 and ni.ExportView is null) Header
ON sc.id = Header.id
WHERE name not in ('dates','stamp','status')
GO
/****** Object:  StoredProcedure [dbo].[Net_SPInsertPack]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPINSERTPACK) */
CREATE PROCEDURE [dbo].[Net_SPInsertPack] @USERID INTEGER,
@PACKNAME VARCHAR(10),
@PACK IMAGE,
@LENGTH INTEGER,
@FULL BIT
 AS
IF(@Full = 1)
BEGIN
	UPDATE _Net_GeneratedFile SET sent = 1 WHERE sent = 0 And UserID = @UserID
END
INSERT INTO [_Net_GeneratedFile]([UserID], [PackName], [Pack], [Length] , [sent])
VALUES(@UserID,@PackName,@Pack,@Length,0)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPLog]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPLOG) */
CREATE PROCEDURE [dbo].[Net_SPLog] @PROCESS INTEGER,
@MESSAGE VARCHAR(200),
@TIMESTART DATETIME
 AS
INSERT INTO [_Net_Log]([Process], [Message], [timeStart])
VALUES(@Process,@Message,@TimeStart)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveAdminUsers]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPSAVEADMINUSERS) */
CREATE PROCEDURE [dbo].[Net_SPSaveAdminUsers] @LOGINNAME VARCHAR(50),
@USERNAME VARCHAR(50),
@PASSWORD VARCHAR(50),
@USERMANAGER BIT,
@ISNEW BIT
 AS

if (@isNew = 0)
	UPDATE _Net_AdminUser
	SET
		userName  = @userName,
		password  = @password,
		userManager = @userManager
	where
		loginName = @loginName

if (@@ROWCOUNT = 0 OR @isNew = 1)
BEGIN
	INSERT INTO _Net_AdminUser(loginName, userName, password,userManager)
	VALUES (@loginName, @userName, @password, @userManager)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveClientApplication]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPSaveClientApplication */
CREATE PROCEDURE [dbo].[Net_SPSaveClientApplication] @FileID VARCHAR(50),
@File IMAGE,
@Version VARCHAR(20),
@codDevice INTEGER = 1
 AS

DELETE _Net_ClientApplication FROM _Net_ClientApplication WHERE [FileName] = @FileID and codDevice = @codDevice

INSERT INTO _Net_ClientApplication([CodDevice], [FileName], [FileVersion], [File])
VALUES(@codDevice,@FileID,@Version,@File)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveClientPack]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPSaveClientPack */
CREATE PROCEDURE [dbo].[Net_SPSaveClientPack] @UserID INTEGER,
@FileID VARCHAR(20),
@File IMAGE
 AS
INSERT INTO [_Net_ClientPack]([UserID],[FileID], [File])
VALUES(@UserID,@FileID,@File)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveConf]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[Net_SPSaveConf] @LogoID VARCHAR(50),  
@Logo IMAGE,  
@BkgndId VARCHAR(50),  
@Bkgnd IMAGE,  
@ColorFont VARCHAR(7),  
@ColorBkgnd VARCHAR(7),  
@BonificarPsico BIT,  
@OcultarColMuestra BIT  
 AS  
  
IF EXISTS (SELECT * FROM Configuracion)  
BEGIN  
 UPDATE Configuracion  
 SET  
 ColorFont = @ColorFont,  
 ColorBkgnd = @ColorBkgnd,  
 BonificarPsico = @BonificarPsico,  
 OcultarColMuestra = @OcultarColMuestra,  
 LogoFile = @LogoId,  
 Logotipo = @Logo,  
 BkgndFile= @BkgndId,  
 ImagendeFondo = @Bkgnd,  
 status = 0  
END  
ELSE  
BEGIN  
INSERT INTO  [Configuracion]([ColorFont], [ColorBkgnd], [BonificarPsico],  
  [OcultarColMuestra],  
  [LogoFile], [Logotipo], [BkgndFile], [ImagendeFondo], [Status])  
VALUES(@ColorFont, @ColorBkgnd, @BonificarPsico,  
 @OcultarColMuestra,  
 @LogoID, @Logo, @BkgndId, @Bkgnd,  0)  
  
END  
  
DECLARE @allUsers INT
SET @allUsers  = dbo.fc_GetAllUsersKey()

DELETE _Net_UserParameter  
WHERE  
 UserID = @allUsers AND  
 ParamName in ('ColorFont','ColorBkgnd','BonPsico','ColMuestra')  
  


  
--select * from _Net_UserParameter  
  
INSERT INTO _Net_UserParameter(UserID,ParamName,ParamValue)  
VALUES(@allUsers,'ColorFont',@ColorFont)  
  
INSERT INTO _Net_UserParameter(UserID,ParamName,ParamValue)  
VALUES(@allUsers,'ColorBkgnd',@ColorBkgnd)  
  
INSERT INTO _Net_UserParameter(UserID,ParamName,ParamValue)  
VALUES(@allUsers,'BonPsico',Convert(varchar,@BonificarPsico))  
  
INSERT INTO _Net_UserParameter(UserID,ParamName,ParamValue)  
VALUES(@allUsers,'ColMuestra',Convert(varchar,@OcultarColMuestra))
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveDescuentoCanal]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPSaveDescuentoCanal */
CREATE PROCEDURE [dbo].[Net_SPSaveDescuentoCanal] @codCanal VARCHAR(5),
@descuento FLOAT(53),
@status INTEGER
 AS

IF EXISTS (SELECT * FROM descuentoCanal WHERE codCanal = @codCanal)
BEGIN
	UPDATE descuentoCanal
	SET descuento = @descuento,
		Status	  = @status
	WHERE codCanal = @codCanal
END
ELSE
BEGIN
	INSERT INTO descuentoCanal(CodCanal, descuento, status)
	VALUES(@codCanal, @descuento, @status)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveImage]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPSaveImage */
CREATE PROCEDURE [dbo].[Net_SPSaveImage] @FileID VARCHAR(50),
@File IMAGE,
@Version VARCHAR(20),
@Duration INTEGER
 AS

IF EXISTS (SELECT * FROM _Net_Images WHERE FileName =@FileID)
BEGIN
	UPDATE _Net_Images
	SET FileVersion = CONVERT(VARCHAR,(CONVERT(INT,fileVersion) + 1)),
	[File] = @File,
	Duracion = @Duration,
	Status = 0
	WHERE [FileName]= @FileID
END
ELSE
BEGIN
	INSERT INTO _Net_Images([CodDevice], [FileName], [FileVersion], [File],Duracion,Status)
	VALUES(1,@FileID,@Version,@File,@Duration,0)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveSchTask]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPSAVESCHTASK) */
CREATE PROCEDURE [dbo].[Net_SPSaveSchTask] @PROCESS INTEGER,
@DESCRIP VARCHAR(30),
@DESDE VARCHAR(4),
@HASTA VARCHAR(4),
@TYPE INTEGER,
@RECUR INTEGER
 AS
INSERT INTO [_Net_SchTask]([CodProcess], [Descripcion], [Desde], [Hasta], [SchType], [Recurs])
VALUES(@Process,@Descrip,@Desde,@Hasta,@type,@Recur)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveUser]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPSAVEUSER) */
CREATE PROCEDURE [dbo].[Net_SPSaveUser] @NOMBRE VARCHAR(50),
@CODTIPO INTEGER,
@CODDISPOSITIVO INTEGER,
@CODIGO VARCHAR(20),
@USERID INTEGER,
@ACTIVE BIT,
@DATASOURCEID INTEGER,
@GRUPOLAB VARCHAR(10) = null
 AS
DECLARE @NewUserID int
DECLARE @ParamName varchar(50)

IF(@UserID != 0)
BEGIN
 UPDATE _Net_User
 SET
  Name  = @Nombre,
  CodDevice = @CodDispositivo,
  CodType  = @CodTipo,
  active  = @active
 WHERE UserID = @UserID

 DELETE _Net_UserParameter WHERE UserID = @UserID AND ParamName IN ('Cliente','Vendedor','Laboratorio','KeyCode','Pack', 'Supervisor', 'VendedorInst', 'GrupoLab')

 SET @NewUserID = @UserID
END
ELSE
BEGIN
 INSERT INTO [_Net_User]([Name], [CodDevice], [CodType], active, datasourceid)
 VALUES(@Nombre,@CodDispositivo,@CodTipo, @active, @dataSourceID)

 SELECT @NewUserID = @@IDENTITY
END

SELECT @ParamName = [Description] FROM _Net_UserType WHERE CodType = @CodTipo

IF (@ParamName IS NOT NULL)
BEGIN
	INSERT INTO [_Net_UserParameter]([UserID], [ParamName], [ParamValue])
	VALUES(@NewUserID,@ParamName,@Codigo)
END

INSERT INTO [_Net_UserParameter]([UserID], [ParamName], [ParamValue])
SELECT @NewUserID,'KeyCode', KeyCode
FROM _Net_User WHERE UserID = @NewUserID

INSERT INTO [_Net_UserParameter]([UserID], [ParamName], [ParamValue])
VALUES(@NewUserID,'Pack', '0')

if (@grupoLab IS NOT NULL AND @grupoLab<> '')
BEGIN
	INSERT INTO [_Net_UserParameter]([UserID], [ParamName], [ParamValue])
	VALUES(@NewUserID,'GrupoLab', @grupoLab)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSaveUserParam]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPSaveUserParam */
CREATE PROCEDURE [dbo].[Net_SPSaveUserParam] @UserID INTEGER,
@paramName VARCHAR(20),
@paramValue VARCHAR(100),
@status INTEGER,
@isNew BIT
 AS

if (@isNew = 0)
	UPDATE _Net_UserParameter
	SET
		paramValue = @paramValue,
		status     = @status,
		dates	   = getdate()
	WHERE
		userId		= @userid AND
		paramName	= @paramName


IF (@isNew = 1 OR @@rowcount = 0)
BEGIN
	/*se da de alta porque no existe*/
	INSERT INTO _Net_UserParameter(userid, paramName, paramvalue, status, dates)
	VALUES (@userid, @paramName, @paramValue, @status, getdate())
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSetPedidoStatus]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPSetPedidoStatus */
CREATE PROCEDURE [dbo].[Net_SPSetPedidoStatus] @CodPedido INTEGER,
@UserID INTEGER,
@Status BIT
 AS
UPDATE Pedido
SET status = @Status
WHERE CodPedido = @CodPedido AND UserID = @UserID
GO
/****** Object:  StoredProcedure [dbo].[Net_SPSetSchStatus]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Alter (NET_SPSETSCHSTATUS) */
CREATE PROCEDURE [dbo].[Net_SPSetSchStatus] @CODSCHED INTEGER
 AS
UPDATE _Net_SchTask SET LastProcess = GetDate() WHERE CodSched = @CodSched
UPDATE _Net_SchTask SET status = 1 WHERE CodSched = @CodSched AND SchType = 3
GO
/****** Object:  StoredProcedure [dbo].[Net_SPUpdateUserParam]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPUpdateUserParam */
CREATE PROCEDURE [dbo].[Net_SPUpdateUserParam] @UserID INTEGER,
@Param VARCHAR(20),
@ParamValue VARCHAR(20)
 AS

IF EXISTS(SELECT * FROM _Net_UserParameter WHERE @UserID = UserID and ParamName like @Param)
BEGIN
	UPDATE _Net_UserParameter SET ParamValue = @ParamValue WHERE @UserID = UserID and ParamName like @Param
END
ELSE
BEGIN
	INSERT _Net_UserParameter(UserID, ParamName, ParamValue)
	VALUES(@UserID,@Param,@ParamValue)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPUser]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPUser */
CREATE PROCEDURE [dbo].[Net_SPUser] @UserIDs VARCHAR(200)
 AS
DECLARE @select AS varchar(500)

set @select = 'SELECT u.[UserID], [Name], [CodDevice], [CodType], [KeyCode], [HDID], isnull(p.ParamValue,0) UserNextPack, isnull(LastStamp,0) LastStamp ,dbo.fc_GetUserSerial(KeyCode,Getdate()) AS SerialCode, dataSourceID
FROM [_Net_User] u
LEFT OUTER JOIN _Net_UserParameter p ON (u.UserID = p.UserID AND p.ParamName = ''UserNextPack'')
WHERE u.status = 0
AND (u.UserID in (' + @UserIDs + ') OR ' + @UserIDs + '= -1)'
exec(@select)
GO
/****** Object:  StoredProcedure [dbo].[Net_SPUserParam]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPUserParam */
CREATE PROCEDURE [dbo].[Net_SPUserParam] @UserID INTEGER,
@Stamp BINARY(8)
 AS

DECLARE @pack int
SET @pack = 0
SELECT @pack = ParamValue from _Net_UserParameter WHERE UserID = @UserID AND ParamName = 'UserNextPack'
SET @pack = @pack + 1

UPDATE _Net_User SET LastStamp = @Stamp WHERE UserID = @UserID

IF EXISTS (SELECT * FROM _Net_UserParameter WHERE UserID = @UserID AND ParamName = 'UserNextPack')
BEGIN
	UPDATE _Net_UserParameter SET ParamValue = @Pack WHERE UserID = @UserID AND ParamName = 'UserNextPack'
END
ELSE
BEGIN
	INSERT INTO _Net_UserParameter(ParamName,ParamValue,UserID)
	VALUES('UserNextPack',@pack,@UserID)
END
GO
/****** Object:  StoredProcedure [dbo].[Net_SPUserReg]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPUserReg */
CREATE PROCEDURE [dbo].[Net_SPUserReg] @Serial VARCHAR(100),
@HDID VARCHAR(100)
 AS
UPDATE _Net_User SET HDID = @HDID
WHERE dbo.fc_GetUserSerial(KeyCode,Getdate()) = @Serial

SELECT UserID, KeyCode, HDID FROM _Net_User
WHERE dbo.fc_GetUserSerial(KeyCode,Getdate()) = @Serial
GO
/****** Object:  StoredProcedure [dbo].[Net_SPUserValidate]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: Net_SPUserValidate */
CREATE PROCEDURE [dbo].[Net_SPUserValidate] @UserID INTEGER,
@Key VARCHAR(100),
@HDID VARCHAR(100)
 AS
DECLARE @User	int
DECLARE @active bit
set @User	= 0
set @active = 0

SELECT	@User = UserID , @active = active
FROM	_Net_User
WHERE
		UserID  =  @UserID AND
		KeyCode = @Key     AND
		HDID    = @HDID

select (CASE
			WHEN @User > 0 AND @active = 1 THEN 1
			ELSE 0
		END
		)
GO
/****** Object:  StoredProcedure [dbo].[NetOrder_Pedi_estado]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: NetOrder_Pedi_estado */
CREATE PROCEDURE [dbo].[NetOrder_Pedi_estado] 
 AS

--Creo Temporal

declare @tmp Table
(
	UserId int,
	CodPedido int,
	CodInstalacion int,
	CodCliente varchar(10),
	CodVendedor char(5),
	CodProducto varchar(20),
	Cantidad float,
	Dates DateTime,
	Instala char (10)
)

declare @tabla Table
(
	UserId int,
	CodPedido int,
	CodCliente varchar(10),
	CodProducto varchar(20),
	Estado varchar(2)
)

--Pedidos de NetOrder en mes Actual

insert into @tmp
select 	p.UserId,
	p.CodPedido,
	p.CodInstalacion,
	p.CodCliente,
	p.CodVendedor,
	d.CodProducto,
	(d.Cantidad + d.CantBonif),
	Convert(varchar,p.Dates,112), --Fecha sin hora y minutos,
	substring (id.name,1,10)
from 	pedido p,
	pedidoDetalle d,
	_net_user id
WHERE 	p.UserId = d.UserId
	and p.UserID = id.userID
	and p.CodPedido = d.CodPedido
	and p.dates > (select   fecha_ult_cierre   from sacdomlet..cierre_transacciones with (NOLOCK)
			where modulo = 'V'
			and cierre_nume = (select max (cierre_nume)  from sacdomlet..cierre_transacciones
						where modulo = 'V') )


--JOIN CON PEDIDOS

--Pedidos NO AUTORIZADOS
insert into @tabla
select t.UserID, t.CodPedido,
	t.CodCliente,
	t.CodProducto, 'NA' as Estado
--into #Tabla
from pedi_cabe c with (NOLOCK), pedi_items i with (NOLOCK), @tmp t
where
	--c.pedi_codi in ('PILA','PIN' , 'PEDAU')
	c.pedi_codi in ('PEDAU')
	and c.pedi_codi = i.pedi_codi
	and c.pedi_nume = i.pedi_nume
	and c.sucur = i.sucur
	--Join con Temporal
	and t.CodCliente = c.cliente
	and t.CodVendedor = c.vende
	and t.CodProducto = i.produc
	and t.cantidad = i.Canti_pedi
	and c.esta = 'S'
	and i.esta = 'I'
	and isnull(canti_entre,0) = 0
	--Fecha Tal vez podría ser mayor la de sac a netorder
	and t.dates <= c.fecha


--Pedidos Cerrados
insert into @tabla
select t.UserID, t.CodPedido,
	t.CodCliente,
	t.CodProducto, 'NA' as Estado
--into #Tabla
from pedi_cabe c with (NOLOCK), pedi_items i with (NOLOCK), @tmp t
where
	--c.pedi_codi in ('PILA','PIN' , 'PEDAU')
	c.pedi_codi in ('PEDAU')
	and c.pedi_codi = i.pedi_codi
	and c.pedi_nume = i.pedi_nume
	and c.sucur = i.sucur
	--Join con Temporal
	and t.CodCliente = c.cliente
	and t.CodVendedor = c.vende
	and t.CodProducto = i.produc
	and t.cantidad = i.Canti_pedi
	and c.esta = 'C'
	and i.esta = 'A'
	and isnull(canti_entre,0) = 0
	--Fecha Tal vez podría ser mayor la de sac a netorder
	and t.dates <= c.fecha


--Pedidos Pendientes
insert into @tabla
select t.UserID, t.CodPedido,
	t.CodCliente,
	t.CodProducto, 'PE' as Estado
from pedi_cabe c with (NOLOCK), pedi_items i with (NOLOCK), @tmp t
where
	--c.pedi_codi in ('PILA','PIN' , 'PEDAU')
	c.pedi_codi in ('PEDAU')
	and c.pedi_codi = i.pedi_codi
	and c.pedi_nume = i.pedi_nume
	and c.sucur = i.sucur
	--Join con Temporal
	and t.CodCliente = c.cliente
	and t.CodVendedor = c.vende
	and t.CodProducto = i.produc
	and t.cantidad = i.Canti_pedi
	and c.esta in ('P', 'I' , 'M')
	and isnull(canti_entre,0) = 0
	--Fecha Tal vez podría ser mayor la de sac a netorder
	and t.dates <= c.fecha


--Pedidos con Items Facturados 100%
insert into @tabla
select t.UserID, t.CodPedido,
	t.CodCliente,
	t.CodProducto, 'FC' as Estado
from pedi_cabe c with (NOLOCK), pedi_items i with (NOLOCK), @tmp t
where
	--c.pedi_codi in ('PILA','PIN' , 'PEDAU')
	c.pedi_codi in ('PEDAU')
	and c.pedi_codi = i.pedi_codi
	and c.pedi_nume = i.pedi_nume
	and c.sucur = i.sucur
	--Join con Temporal
	and t.CodCliente = c.cliente
	and t.CodVendedor = c.vende
	and t.CodProducto = i.produc
	and t.cantidad = i.Canti_pedi
	and c.esta not in ('A')
	and i.esta in ('C')
	and isnull(canti_entre,0) = i.canti_pedi
	and isnull(canti_entre,0) > 0
	--Fecha Tal vez podría ser mayor la de sac a netorder
	and t.dates <= c.fecha


--Pedidos con Items Facturados Parcial
insert into @tabla
select 	t.UserID, t.CodPedido,
	t.CodCliente,
	t.CodProducto, 'FP' as Estado
from pedi_cabe c with (NOLOCK), pedi_items i with (NOLOCK), @tmp t
where
	--c.pedi_codi in ('PILA','PIN' , 'PEDAU')
	c.pedi_codi in ('PEDAU')
	and c.pedi_codi = i.pedi_codi
	and c.pedi_nume = i.pedi_nume
	and c.sucur = i.sucur
	--Join con Temporal
	and t.CodCliente = c.cliente
	and t.CodVendedor = c.vende
	and t.CodProducto = i.produc
	and t.cantidad = i.Canti_pedi
	and c.esta not in ('A')
	and i.esta not in ('A')
	and isnull(canti_entre,0) < i.canti_pedi
	and isnull(canti_entre,0) > 0
	--Fecha Tal vez podría ser mayor la de sac a netorder
	and t.dates <= c.fecha


select UserId, CodPedido, CodProducto, max(Estado) Estado from @tabla
group by UserId, CodPedido, CodCliente, CodProducto
order by UserId, CodPedido
GO
/****** Object:  StoredProcedure [dbo].[NetOrder_SPsendMail]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[NetOrder_SPsendMail] 
 
AS
BEGIN
DECLARE 
@salida TABLE (codDevolucion INT,codInstalacion INT,body VARCHAR(MAX),eMail VARCHAR(100),subject VARCHAR(MAX)) 
DECLARE 
@productos VARCHAR(MAX) ='',
@devoProducto_descripcion AS VARCHAR(MAX) ='',
@devoMotivos_descripcion AS VARCHAR(MAX) = '',
@devolucionDetalle_cantidad  AS VARCHAR(MAX) ='',
@devolucionDetalle_lote   AS VARCHAR(MAX) = '',
@codInstalacion INT,
@codDevolucion INT,
@eMail VARCHAR(100),
@mailTemplate AS VARCHAR(MAX) = 
'<div style="width:100%;">'+
'<table cellspacing="0" cellpadding="0" style="width:100%;border: solid 1px #999999;">'+
'<tbody>'+
'<tr>'+
'<td style="background-color: #CFDCE6;color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px;font-weight: bold; padding: 2px 5px;height: 20px;" colspan="2">Devolucion</td>'+
'</tr>'+
'<tr>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; padding: 2px 5px; width: 150px;height: 25px;">Código</td>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; font-weight: normal; padding: 2px 5px; height: 25px;">@@Código@@</td>'+
'</tr>'+
'<tr>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; padding: 2px 5px; width: 150px;height: 25px;">Fecha</td>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; font-weight: normal; padding: 2px 5px; height: 25px;">@@Fecha@@</td>'+
'</tr>'+
'<tr>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; padding: 2px 5px; width: 150px;height: 25px;">Cliente</td>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; font-weight: normal; padding: 2px 5px; height: 25px;">@@Cliente@@</td>'+
'</tr>'+
'<tr>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; padding: 2px 5px; width: 150px;height: 25px;">Vendedor</td>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; font-weight: normal; padding: 2px 5px; height: 25px;">@@Vendedor@@</td>'+
'</tr>'+
'<tr>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; padding: 2px 5px; width: 150px;height: 25px;">Sucursal</td>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; font-weight: normal; padding: 2px 5px; height: 25px;">@@Sucursal@@</td>'+
'</tr>'+
'<tr>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; padding: 2px 5px; width: 150px;height: 25px;">Origen</td>'+
'<td style="color: #406480;font-family: Verdana, Helvetica, sans-serif;font-size: 11px; font-weight: normal; padding: 2px 5px; height: 25px;">@@Origen@@</td>'+
'</tr>'+
'</tbody>'+
'</table>'+
'</div>'+
'<br>'+
'<table style="width:100%">'+      
'<tbody><tr>'+
'<td align="right">'+
'<div  style="width:100%;background-color: #FFFFFF; overflow-x: hidden;">'+
'<table border="0" cellspacing="0" cellpadding="0"  style="width:100%;border: solid 1px #999999;">'+
'<thead>'+
'<tr>'+
'<th style="font-family: Verdana, Helvetica, sans-serif;font-size: 11px;font-weight: normal; background-color: #CFDCE6; color: #406480; text-align: left; padding: 4px;" height="0" colspan="5"></th>'+
'</tr>'+
'<tr>'+
'<th style="font-family: Verdana, Helvetica, sans-serif;font-size: 11px;font-weight: normal;background-color: #CFDCE6; color: #406480; text-align: left; padding: 4px;">Producto</th>'+
'<th style="font-family: Verdana, Helvetica, sans-serif;font-size: 11px;font-weight: normal;background-color: #CFDCE6; color: #406480; text-align: left; padding: 4px;">Motivo</th>'+
'<th style="font-family: Verdana, Helvetica, sans-serif;font-size: 11px;font-weight: normal;background-color: #CFDCE6; color: #406480; text-align: left; padding: 4px;">Cantidad</th>'+
'<th style="font-family: Verdana, Helvetica, sans-serif;font-size: 11px;font-weight: normal;background-color: #CFDCE6; color: #406480; text-align: left; padding: 4px;">Lote</th>'+
'</tr>'+
'</thead>'+
'<tbody>'+
'@@productos@@'+
'</tbody>'+
'</table>'+
'</div>',

@mailTemplateProducto AS VARCHAR(MAX) =
'<tr style="background-color: #F3F6F9;">'+
'<td style="text-align: left;font-family: Verdana, Helvetica, sans-serif;font-size: 11px;color: #666666;border-bottom: solid 1px #DADDE0; padding: 4px; cursor: default;">@@Producto@@</td>'+
'<td style="text-align: left;font-family: Verdana, Helvetica, sans-serif;font-size: 11px;color: #666666;border-bottom: solid 1px #DADDE0; padding: 4px; cursor: default;">@@Motivo@@</td>'+
'<td style="text-align: left;font-family: Verdana, Helvetica, sans-serif;font-size: 11px;color: #666666;border-bottom: solid 1px #DADDE0; padding: 4px; cursor: default;">@@Cantidad@@</td>'+
'<td style="text-align: left;font-family: Verdana, Helvetica, sans-serif;font-size: 11px;color: #666666;border-bottom: solid 1px #DADDE0; padding: 4px; cursor: default;">@@Lote@@</td>'+
'</tr style="background-color: #F3F6F9;">',

@boletaDevolucion AS VARCHAR(MAX) = '<br><br><br><table cellspacing="0" border="0" style="font-family:Calibri; font-size:x-small">
	<colgroup width="37"></colgroup>
	<colgroup width="31"></colgroup>
	<colgroup width="564"></colgroup>
	<colgroup width="161"></colgroup>
	<colgroup width="474"></colgroup>
	<colgroup width="37"></colgroup>	<tr>
		<td style="border-top: 2px solid #002060; border-left: 2px solid #002060" height="74" align="left" valign=middle><font size=3 color="#000000"></font></td>
		<td style="border-top: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"></font></td>
		<td style="border-top: 2px solid #002060" colspan=3 align="left" valign=middle><font size=3 color="#000000"></font>
		</td>
		<td style="border-top: 2px solid #002060; border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="28" align="left" valign=middle><b><font size=3 color="#000000"></font></b></td>
		<td colspan=4 align="center" valign=middle><b><font size=4 color="#002060">CONDICIONES EN QUE SE TOMA LA MERCADERIA</font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><b><font size=3 color="#000000"></font></b></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="47" align="left" valign=middle><font size=3 color="#000000"></font></td>		<td colspan=4 align="left" valign=middle><font size=3 color="#000000">La mercadería se recibe bajo los siguientes lineamientos, por lo tanto el único documento Comercial y Jurídico que cierra esta transacción y obliga a las partes será en todo caso la Nota de Crédito emitida por Leterago, S.A.</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="22" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="28" align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-top: 2px solid #002060; border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="center" valign=middle><b><font size=4 color="#002060"> POR VENCIMIENTO</font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="25" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-top: 2px solid #002060; border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 rowspan=6 align="center" valign=middle><i><font size=3 color="#000000">Leterago, S.A. recibirá mercadería vencida bajo las siguientes condiciones</font></i></td>
		<td style="border-top: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">1. EN EL MES DE VENCIMIENTO …........................................................................   100%</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="25" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">2. UN MES DE VENCIDA …...................................................................................   100%</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="25" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">3. DOS MESES DE VENCIDA …..............................................................................     50%</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="25" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">4. POSTERIOR DE DOS MESES DE VENCIDA ….......................................................       0%</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="25" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">5. PRODUCTOS SIN PRECEDENCIA DE VENTA …....................................................      0%</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="25" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">6. PRODUCTO MARCADO NO DEVOLUTIVO …......................................................       0%</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="21" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="22" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="28" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-top: 2px solid #002060; border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="center" valign=middle><b><font size=4 color="#002060">CONDICIONES</font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="56" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-top: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-top: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="56" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="56" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">Sólo se reconoceran los productos que hubiese sido vendidos por Leterago, S.A.</font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000">El producto se recibirá a consignación, sujeto a revisión de la precedencia de venta, de no localizarse la factura donde se efectuó la venta, Leterago S.A.no se hace responsable</font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="64" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="56" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060; border-left: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060; border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="22" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="28" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-top: 2px solid #002060; border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="center" valign=middle><b><font size=4 color="#002060">OTRAS CONDICIONES</font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="25" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-top: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="67" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="left" valign=middle><b><font size=3 color="#000000">PRODUCTO MARCADO: Será recogido a su vencimiento y no está sujeto a serle reconocido ningún valor.</font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="30" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="42" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="left" valign=middle><b><font size=3 color="#000000">RECONOCIMIENTO DE MERCADERIA:  Esta solicitud de devolución no obliga comercialmente, ni jurídicamente, al reconocimiento de valor alguno por parte de Leterago, S.A. antes de que verifique la precedencia de venta y el cumplimiento de la poltica vigente.</font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="41" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" colspan=3 align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="14" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="21" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="46" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=4 align="left" valign=middle><b><font size=3 color="#000000"><br></font></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="22" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="28" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-top: 2px solid #002060; border-bottom: 2px solid #002060; border-left: 2px solid #002060; border-right: 2px solid #002060" colspan=2 rowspan=3 align="left" valign=middle><b><i><font size=4 color="#002060">Toda devolución sera reconocida con base en politica vigente autorizado por nuestros Laboratorios representados</font></i></b></td>
		<td style="border-top: 2px solid #002060; border-left: 2px solid #002060" align="left" valign=middle><b><i><font size=4 color="#002060">Pedidos</font></i></b></td>
		<td style="border-top: 2px solid #002060; border-right: 2px solid #002060" align="left" valign=middle><i><font size=4 color="#002060">PBX: </font></i></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="28" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-left: 2px solid #002060" align="left" valign=middle><b><i><font size=4 color="#002060">Atención al Cliente</font></i></b></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><i><font size=4 color="#002060">Tel: </font></i></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-left: 2px solid #002060" height="28" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060; border-left: 2px solid #002060" align="left" valign=middle><b><i><font size=4 color="#002060">Créditos y Cobros</font></i></b></td>
		<td style="border-bottom: 2px solid #002060; border-right: 2px solid #002060" align="left" valign=middle><i><font size=4 color="#002060">PBX. </font></i></td>
		<td style="border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
	<tr>
		<td style="border-bottom: 2px solid #002060; border-left: 2px solid #002060" height="39" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
		<td style="border-bottom: 2px solid #002060; border-right: 2px solid #002060" align="left" valign=middle><font size=3 color="#000000"><br></font></td>
	</tr>
</table>'

DECLARE SENTMAILS_DEVOLUTION CURSOR 
        FOR 
        SELECT devolucion.codinstalacion , devolucion.codDevolucion, cliente.generico3
		FROM devolucion
		INNER JOIN cliente ON Cliente.CodCliente = devolucion.codCliente
		INNER JOIN devolucionDetalle ON devolucion.codDevolucion = devolucionDetalle.codDevolucion AND Devolucion.codInstalacion = devolucionDetalle.codInstalacion
	     WHERE ISNULL(mailSent,0) = 0 AND devolucion.status = 0 AND devolucion.dates> '2020-07-01 00:00:00.000' AND cliente.generico3 LIKE '%@%' 
        GROUP BY devolucion.codinstalacion , devolucion.codDevolucion, cliente.generico3
		OPEN SENTMAILS_DEVOLUTION 

		FETCH NEXT FROM SENTMAILS_DEVOLUTION INTO @codInstalacion, @codDevolucion, @eMail

        WHILE (@@FETCH_STATUS = 0)
        BEGIN

			declare @devolucion AS VARCHAR(MAX) = @mailTemplate

				SET @devolucion = replace(@devolucion,  '@@Código@@', @codDevolucion )
				SET @devolucion = replace(@devolucion,  '@@fecha@@',		(select FORMAT(dates,'MM/dd/yyyy hh:mm:s tt') from devolucion WHERE devolucion.codDevolucion = @codDevolucion and Devolucion.codInstalacion=@codInstalacion) )
				SET @devolucion = replace(@devolucion,  '@@cliente@@',		(select Nombre from cliente inner join devolucion ON devolucion.codcliente = cliente.codcliente WHERE devolucion.codDevolucion = @codDevolucion and Devolucion.codInstalacion=@codInstalacion) )
				SET @devolucion = replace(@devolucion,  '@@Vendedor@@',		(select Devolucion.CodVendedor from Devolucion inner join cliente ON devolucion.codcliente = cliente.codcliente WHERE devolucion.codDevolucion = @codDevolucion and Devolucion.codInstalacion=@codInstalacion) )
				SET @devolucion = replace(@devolucion,  '@@Sucursal@@',		(select devolucion.sucursal from Devolucion inner join cliente ON devolucion.codcliente = cliente.codcliente WHERE devolucion.codDevolucion = @codDevolucion and Devolucion.codInstalacion=@codInstalacion) )
				SET @devolucion = replace(@devolucion,  '@@Origen@@',		(select Devolucion.origen from Devolucion inner join cliente ON devolucion.codcliente = cliente.codcliente WHERE devolucion.codDevolucion = @codDevolucion and Devolucion.codInstalacion=@codInstalacion) )

DECLARE SENTMAILS_DEVOLUTION_DETAILS CURSOR FOR

SELECT  DevoProducto.descripcion, DevoMotivos.descripcion, devolucionDetalle.cantidad,ISNULL(devolucionDetalle.lote,'N/A')
			FROM 
				devolucionDetalle
				INNER JOIN DevoProducto ON DevoProducto.codProducto = devolucionDetalle.codProducto
				INNER JOIN DevoMotivos  ON DevoMotivos.codMotivo = devolucionDetalle.codMotivo

				WHERE
				codInstalacion = @codInstalacion
				AND
				codDevolucion =  @codDevolucion 
			
			ORDER BY DevoProducto.descripcion, DevoMotivos.descripcion
			OPEN SENTMAILS_DEVOLUTION_DETAILS;
    FETCH NEXT FROM SENTMAILS_DEVOLUTION_DETAILS INTO @devoProducto_descripcion,@devoMotivos_descripcion,@devolucionDetalle_cantidad ,@devolucionDetalle_lote 
    WHILE @@FETCH_STATUS = 0
    BEGIN

			
			SET @productos =  @productos + REPLACE(REPLACE(REPLACE(REPLACE(@mailTemplateProducto, '@@producto@@',@devoProducto_descripcion), '@@motivo@@', @devoMotivos_descripcion), '@@cantidad@@', @devolucionDetalle_cantidad) ,'@@Lote@@',@devolucionDetalle_lote) 

    FETCH NEXT FROM SENTMAILS_DEVOLUTION_DETAILS INTO @devoProducto_descripcion,@devoMotivos_descripcion,@devolucionDetalle_cantidad ,@devolucionDetalle_lote 
			END;
					CLOSE SENTMAILS_DEVOLUTION_DETAILS;
					DEALLOCATE SENTMAILS_DEVOLUTION_DETAILS;
			SET @devolucion = replace(@devolucion, '@@productos@@', @productos) + @boletaDevolucion

			INSERT INTO @salida 
			SELECT @codDevolucion, @codInstalacion, @devolucion as body,@eMail as eMail, 'LETERAGO - Confirmacion de devolucion recibida' as subject
		
			UPDATE Devolucion SET mailSent=1, mailSentDate=GETDATE() WHERE
			codDevolucion IN (SELECT codDevolucion FROM @salida) AND
			codInstalacion IN (SELECT codInstalacion FROM @salida)

			FETCH NEXT FROM SENTMAILS_DEVOLUTION INTO @codInstalacion, @codDevolucion, @eMail
        END
        CLOSE SENTMAILS_DEVOLUTION
        DEALLOCATE SENTMAILS_DEVOLUTION

		SELECT body, eMail ,subject FROM @salida


END
GO
/****** Object:  StoredProcedure [dbo].[reportDiario]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: REPORTDIARIO */
CREATE PROCEDURE [dbo].[reportDiario] @FECHA DATETIME
 AS
BEGIN
  DECLARE @fechaInicio DATETIME
  DECLARE @fechaFin    DATETIME

   SET @fechaInicio = Cast(Convert(varchar, @fecha,112) as datetime)
   SET @fechafin    = DATEADD(hour, 23, @fechaInicio)
   SET @fechafin    = DATEADD(minute, 59, @fechafin)
   SET @fechafin    = DATEADD(s, 59, @fechafin)

  declare @tmpOut TABLE (
    tSucursal   INT,
    tSucursalDescrip VARCHAR(100),
    tCodVendedor  VARCHAR(10),
    tNomVendedor  VARCHAR(100),
    tventaManana  FLOAT,
    tventaTarde   FLOAT,

    tvisitasTardeLast dateTime,
    tvisitasTardeFirst dateTime,

    tvisitasMananaLast dateTime,
    tvisitasMananaFirst dateTime,

  tvisitasNoEfectivas INT,
  tVisitasConPedido INT,
    tvisitasConCoboDevol INT,
    tvisitasTotal INT,
    tefectividad  FLOAT
  )

  INSERT INTO @tmpOut(tSucursal, tSucursalDescrip, tCodVendedor, tNomVendedor)
  SELECT
 (SELECT TOP 1 cliente.Sucursal FROM cliente WHERE CodVendedor = v.codVendedor AND STATUS = 0 AND cliente.Sucursal IS NOT null),
 '',
 v.CodVendedor,
 v.Nombre
 FROM
  Vendedor v
  left JOIN Laboratorio l ON l.CodLab = v.CodLab
  INNER JOIN _net_userparameter ON
	paramname = 'Vendedor'  collate database_default AND
	paramValue = v.codVendedor  collate database_default
   INNER JOIN _net_user on
		_net_user.userid = _net_userparameter.userid AND
	    _net_user.status = 0 AND
		_net_user.active = 1



  WHERE
 v.[status] = 0
 AND l.CodLab IS NULL
 AND (SELECT TOP 1 cliente.Sucursal FROM cliente WHERE CodVendedor = v.codVendedor AND STATUS = 0 AND cliente.Sucursal IS NOT null) IS NOT NULL


  PRINT 'visitas'

  UPDATE @tmpOut
  SET
   tvisitasTotal = isnull(cant,0)
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin GROUP BY CodVendedor ) visit
  WHERE
  tCodVendedor = visit.CodVendedor

  UPDATE @tmpOut
  SET
   tvisitasTardeLast = flast,
   tvisitasTardefirst = ffirst
  FROM
 (SELECT codVendedor, max(fechahora) as flast, min(fechahora) as ffirst FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND DATEPART(hh, v.FECHAHORA) >= 13 GROUP BY CodVendedor ) visit
  WHERE
  tCodVendedor = visit.CodVendedor

  UPDATE @tmpOut
  SET
   tvisitasMananaLast = flast,
   tvisitasMananafirst = ffirst
  FROM
 (SELECT codVendedor, max(fechahora) as flast, min(fechahora) as ffirst FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND DATEPART(hh, v.FECHAHORA) between 1 and 13 GROUP BY CodVendedor ) visit
  WHERE
  tCodVendedor = visit.CodVendedor


  UPDATE @tmpOut
  SET
   tvisitasNoEfectivas = isnull(cant,0)
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND tomoPedido = 0 GROUP BY CodVendedor) visit
  WHERE
  tCodVendedor = visit.CodVendedor


  UPDATE @tmpOut
  SET
   tvisitasConPedido = isnull(cant,0)
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND tomoPedido = 1 GROUP BY CodVendedor) visit
  WHERE
  tCodVendedor = visit.CodVendedor

  UPDATE @tmpOut
  SET
   tvisitasConCoboDevol = isnull(cant,0)
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND tomoCobranza = 1 GROUP BY CodVendedor) visit
  WHERE
  tCodVendedor = visit.CodVendedor


  UPDATE @tmpOut
  SET
   tefectividad = convert(float, ISNULL(tvisitasConPedido,0)) / convert(float, tVisitasTotal)
  WHERE
  ISNULL(tVisitasTotal,0) > 0


  PRINT 'ventas-1'
  UPDATE @tmpOut SET tventaManana =  p.venta
  FROM
 (
   SELECT
  pedido.CodVendedor,
  SUM(
    round(
      pd.PrecioVenta*pd.Cantidad * (1.00 - ISNULL(pd.descuento,0)/100)
       ,2)
     * ((100.0 - ISNULL(pedido.descuento,0))/100.0)
   )
  AS venta

   FROM
  pedido
  INNER JOIN pedidodetalle pd ON
   pd.CodPedido = pedido.CodPedido AND
   pd.UserID    = pedido.UserID

   WHERE
   pedido.dates BETWEEN @fechaInicio AND @fechaFin AND
   datepart(hh, pedido.dates) < 13
   GROUP BY pedido.CodVendedor
 ) p
  WHERE
 p.codVendedor = tCodVendedor


  PRINT 'ventas-2'
  UPDATE @tmpOut SET tventaTarde =  p.venta
  FROM
 (
   SELECT
  pedido.CodVendedor,
  SUM(
    round(
      pd.PrecioVenta*pd.Cantidad * (1.00 - ISNULL(pd.descuento,0)/100)
       ,2)
     * ((100.0 - ISNULL(pedido.descuento,0))/100.0)
   )
  AS venta

   FROM
  pedido
  INNER JOIN pedidodetalle pd ON
   pd.CodPedido = pedido.CodPedido AND
   pd.UserID    = pedido.UserID

   WHERE
   pedido.dates BETWEEN @fechaInicio AND @fechaFin AND
   datepart(hh, pedido.dates) >= 13
   GROUP BY pedido.CodVendedor
 ) p
  WHERE
 p.codVendedor = tCodVendedor



  UPDATE @tmpOut
 SET tSucursalDescrip = (CASE tSucursal WHEN  1 THEN 'SIERRA' WHEN 2 THEN 'COSTA' WHEN 3 THEN 'AUSTRO' END)

  UPDATE @tmpOut
  SET
   tventaManana = ISNULL(tventaManana,0),
   tventaTarde = ISNULL(tventaTarde,0),
   tvisitasNoEfectivas = ISNULL(tvisitasNoEfectivas,0),
   tVisitasConPedido = ISNULL(tVisitasConPedido,0),
   tvisitasConCoboDevol = ISNULL(tvisitasConCoboDevol,0),
   tefectividad = ISNULL(tefectividad,0)


  SELECT distinct t.tSucursal, t.tSucursalDescrip, t.tCodVendedor, t.tNomVendedor,

         ROUND(tventaManana, 0) AS tventaManana, round(tventaTarde,0) AS tventaTarde,
          ROUND(tventaManana, 0) + round(tventaTarde,0) AS tVentaTotal,
         t.tvisitasMananaFirst,
         t.tvisitasMananaLast,
         t.tvisitasTardeFirst,
         t.tvisitasTardeLast,
         t.tvisitasNoEfectivas, t.tVisitasConPedido, t.tvisitasConCoboDevol,
         t.tefectividad
    FROM @tmpOut t


END
GO
/****** Object:  StoredProcedure [dbo].[reportEfectividad]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: REPORTEFECTIVIDAD */
CREATE PROCEDURE [dbo].[reportEfectividad] @FECHAINICIO DATETIME,
@FECHAFIN DATETIME
 AS
BEGIN
 if (@fechaInicio = @fechafin)
	SET   @fechafin = dateadd(mi, 59, dateadd(hh,23, @fechafin))

 print @fechafin

  declare @tmpOut TABLE (
    tSucursal   INT,
    tSucursalDescrip VARCHAR(100),
    tCodVendedor  VARCHAR(10),
    tNomVendedor  VARCHAR(100),
    tventaManana  FLOAT,
    tventaTarde   FLOAT,
    tvisitasNoEfectivas INT,
    tvisitasConPedido INT,
    tvisitasConCoboDevol INT,
    tvisitasTotal     INT,
    tefectividad  FLOAT
  )

  INSERT INTO @tmpOut(tSucursal, tSucursalDescrip, tCodVendedor, tNomVendedor)
  SELECT
 (SELECT TOP 1 cliente.Sucursal FROM cliente WHERE CodVendedor = v.codVendedor AND STATUS = 0 AND cliente.Sucursal IS NOT null),
 '',
 v.CodVendedor,
 v.Nombre
 FROM
  Vendedor v
  left JOIN Laboratorio l ON l.CodLab = v.CodLab
  INNER JOIN _net_userparameter ON
	paramname = 'Vendedor'  collate database_default AND
	paramValue = v.codVendedor  collate database_default
   INNER JOIN _net_user on
		_net_user.userid = _net_userparameter.userid AND
	    _net_user.status = 0 AND
		_net_user.active = 1
  WHERE
 v.[status] = 0
 AND l.CodLab IS NULL
 AND (SELECT TOP 1 cliente.Sucursal FROM cliente WHERE CodVendedor = v.codVendedor AND STATUS = 0 AND cliente.Sucursal IS NOT null) IS NOT NULL


  PRINT 'visitas'

  UPDATE @tmpOut
  SET
   tvisitasTotal = cant
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin GROUP BY CodVendedor) visit
  WHERE
  tCodVendedor = visit.CodVendedor

  UPDATE @tmpOut
  SET
   tvisitasNoEfectivas = cant
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND tomoPedido = 0 GROUP BY CodVendedor) visit
  WHERE
  tCodVendedor = visit.CodVendedor


  UPDATE @tmpOut
  SET
   tvisitasConPedido = cant
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND tomoPedido = 1 GROUP BY CodVendedor) visit
  WHERE
  tCodVendedor = visit.CodVendedor

  UPDATE @tmpOut
  SET
   tvisitasConCoboDevol = cant
  FROM
 (SELECT codVendedor, COUNT(*) cant FROM visita v WHERE fechaHora BETWEEN @fechaInicio AND @fechaFin AND tomoCobranza = 1 GROUP BY CodVendedor) visit
  WHERE
  tCodVendedor = visit.CodVendedor


  UPDATE @tmpOut
  SET
   tefectividad = convert(float, ISNULL(tvisitasConPedido,0)) / convert(float, tVisitasTotal)
  WHERE
  tVisitasTotal IS NOT NULL


  PRINT 'ventas-1'
  UPDATE @tmpOut SET tventaManana =  p.venta
  FROM
 (
   SELECT
  pedido.CodVendedor,
  SUM(
    round(
      pd.PrecioVenta*pd.Cantidad * (1.00 - ISNULL(pd.descuento,0)/100)
       ,2)
     * ((100.0 - ISNULL(pedido.descuento,0))/100.0)
   )
  AS venta

   FROM
  pedido
  INNER JOIN pedidodetalle pd ON
   pd.CodPedido = pedido.CodPedido AND
   pd.UserID    = pedido.UserID

   WHERE
   pedido.dates BETWEEN @fechaInicio AND @fechaFin AND
   datepart(hh, pedido.dates) < 13
   GROUP BY pedido.CodVendedor
 ) p
  WHERE
 p.codVendedor = tCodVendedor


  PRINT 'ventas-2'
  UPDATE @tmpOut SET tventaTarde =  p.venta
  FROM
 (
   SELECT
  pedido.CodVendedor,
  SUM(
    round(
      pd.PrecioVenta*pd.Cantidad * (1.00 - ISNULL(pd.descuento,0)/100)
       ,2)
     * ((100.0 - ISNULL(pedido.descuento,0))/100.0)
   )
  AS venta

   FROM
  pedido
  INNER JOIN pedidodetalle pd ON
   pd.CodPedido = pedido.CodPedido AND
   pd.UserID    = pedido.UserID

   WHERE
   pedido.dates BETWEEN @fechaInicio AND @fechaFin AND
   datepart(hh, pedido.dates) >= 13
   GROUP BY pedido.CodVendedor
 ) p
  WHERE
 p.codVendedor = tCodVendedor



  UPDATE @tmpOut
 SET tSucursalDescrip = (CASE tSucursal WHEN  1 THEN 'SIERRA' WHEN 2 THEN 'COSTA' WHEN 3 THEN 'AUSTRO' END)

  UPDATE @tmpOut
  SET
  	tventaManana = ISNULL(tventaManana,0),
  	tventaTarde = ISNULL(tventaTarde,0),
  	tvisitasNoEfectivas = ISNULL(tvisitasNoEfectivas,0),
  	tVisitasConPedido = ISNULL(tVisitasConPedido,0),
  	tvisitasConCoboDevol = ISNULL(tvisitasConCoboDevol,0),
  	tvisitasTotal= ISNULL(tvisitasTotal,0),
  	tefectividad = ISNULL(tefectividad,0)


  SELECT distinct t.tSucursal, t.tSucursalDescrip, t.tCodVendedor, t.tNomVendedor,

         ROUND(tventaManana, 0) AS tventaManana, round(tventaTarde,0) AS tventaTarde,
		ROUND(tventaManana, 0) + round(tventaTarde,0) AS tVentaTotal,

         t.tvisitasNoEfectivas, t.tVisitasConPedido, t.tvisitasConCoboDevol, tvisitasTotal,
         t.tefectividad
    FROM @tmpOut t

END
GO
/****** Object:  StoredProcedure [dbo].[SP_ClientView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[SP_ClientView]
	@page int = NULL,
	@pageRows int = NULL,
	@codVendedor nvarchar(max) = NULL,
	@usuarioLogueado INT = NULL
AS
BEGIN
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	-- SP_EmptyTemplate @page = 1

	SET NOCOUNT ON;
	
	IF @page IS NULL BEGIN SET @page = (SELECT 1) END 
	IF @pageRows IS NULL BEGIN SET @pageRows = 5000 END 
	
	DECLARE @minRow INT = (SELECT ((@page - 1) * @pageRows) + 1)
	DECLARE @maxRow INT = (SELECT ((@page - 1) * @pageRows) + @pageRows)


	SELECT * FROM (
		SELECT 
			ROW_NUMBER() OVER (ORDER BY c.Nombre ASC ,c.CodCliente) AS [Row]
			--, c.*
			,c.CodCliente
			,   '[' + c.CodCanal + '] [' + ISNULL(c.generico1,'') + '] [' + c.CodCliente + ']             ' + c.Nombre AS Nombre
			, (c.Provincia + ' - ' + c.Localidad + ' - ' + c.CalleNum) AS Direccion 
			, c.Sucursal
			--, r.Description AS RolDesc
			, 1 AS projectId
			, 'All' AS projectDesc
			, Telefono
			, c.GENERICO1
			, c.GENERICO2
			, c.GENERICO3
			, c.razonSocial
			, c.CodCanal
			, convert(varchar, ch.fechaExtensionVencimiento, 103) as fechaVencimiento 
			, ch.nroRegistro
			, ch.nivelDeHabilitacion
			, ch.tipoRegistro

		FROM [Cliente] c
		--INNER JOIN ClienteVendedor cv ON cv.CodCliente = c.CodCliente AND (cv.CodVendedor = @filters OR @filters = '')
		INNER JOIN (SELECT DISTINCT codCliente,MAX(direccion) as direccion FROM ClienteDireccion GROUP BY codCliente) cd ON cd.codCliente = c.CodCliente and c.status = 0 
		LEFT JOIN clienteHabilitacion ch ON ch.CodCliente = c.CodCliente
		WHERE 1=1 
		AND (codVendedor = '' OR EXISTS (SELECT * FROM ClienteVendedor cv WHERE cv.CodCliente = c.CodCliente AND cv.CodVendedor = codVendedor AND cv.Status = 0))
		OR (codVendedor = 'FAR' OR EXISTS (SELECT * FROM ClienteVendedor cv WHERE cv.CodCliente = c.CodCliente))

	) aa
	WHERE 1=1

	--AND aa.[Row] BETWEEN @minRow AND @maxRow
	--AND (@filters IS NULL OR (
	--	cv.CodVendedor = dbo.GetFilterValue(@filters, 'Id')
	--))
	

END


GO
/****** Object:  StoredProcedure [dbo].[SP_Conjunto]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =============================================
-- Author:		<Author,,Name>
-- Create date: <Create Date,,>
-- Description:	<Description,,>
-- =============================================
CREATE PROCEDURE [dbo].[SP_Conjunto]
	@codVendedor varchar(20)
AS
BEGIN
	SET NOCOUNT ON;

	SELECT DISTINCT CodConjunto, Descripcion FROM ConjuntosVendedores where EmplCod = @codVendedor AND TipoOperacionDesc IN ('Venta factura', 'Gasto Factura')
END
GO
/****** Object:  StoredProcedure [dbo].[SP_Discount]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[SP_Discount]
 @productoSeleccionado VARCHAR(30) = '004-001-005'
,@cantidadIngresada INT = 3
,@precioUnidadParam VARCHAR(30) = '3.55'
,@clienteSeleccionado varchar(20) = '0001'
,@codCanal varchar(3)
,@codConjunto varchar(20)
AS
BEGIN
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
--DECLARE @productoSeleccionado VARCHAR(30) = ''
--DECLARE @cantidadIngresada INT = 3
--DECLARE @precioUnidad FLOAT = 3.55
--DECLARE @clienteSeleccionado varchar(20) = '0001'

IF(@cantidadIngresada = -1)
BEGIN
	SET @cantidadIngresada = NULL
END
DECLARE @precioUnidad FLOAT = CAST(@PrecioUnidadParam AS FLOAT)
DECLARE @codGrupoDescuento varchar(20)
declare @grupoProducto varchar(30)

SET @codGrupoDescuento = coalesce( (SELECT DISTINCT GruDescuento FROM Conjuntos WHERE CodConjunto = @codConjunto)
								, (SELECT DISTINCT Descuento FROM Cliente WHERE CodCliente = @clienteSeleccionado)
								, (SELECT DISTINCT Descuento FROM Canal WHERE CodCanal= @codCanal))		

SET @grupoProducto = (SELECT TOP 1 Grupo FROM Producto WHERE CodProducto = @productoSeleccionado)

-------------
-- DESCUENTOS
-------------
DECLARE @DESCUENTO_CLIENTE_PRODUCTO TABLE(CLIENTEID varchar(30), PRODUCTOCODE varchar(30), DESCUENTO varchar(30), UNI_DESDE int, UNI_HASTA int, APLICA_OTROS bit, APLICA_BONIF int, [STATUS] bit, tipo varchar(30), ProdDescGpoCod varchar(40))

-- Cliente
INSERT INTO @DESCUENTO_CLIENTE_PRODUCTO(CLIENTEID, PRODUCTOCODE, DESCUENTO, UNI_DESDE, UNI_HASTA, APLICA_OTROS, APLICA_BONIF, [STATUS], tipo, ProdDescGpoCod)
SELECT 
	@clienteSeleccionado AS CLIENTEID, CASE WHEN CodProducto IS NULL THEN '-1' ELSE CodProducto END AS PRODUCTOCODE, DescTotal AS DESCUENTO,CantDesde AS UNI_DESDE, CantHasta AS UNI_HASTA, CASE WHEN BusquedaContinua = 'NO' THEN 0 ELSE 1 END AS APLICA_OTROS, 1 AS APLICA_BONIF, [status] AS [STATUS], CASE WHEN CodProducto IS NOT NULL THEN 1 WHEN ProdDescGpoCod IS NOT NULL THEN 2 ELSE 3 END AS tipo, null
FROM 
	PolComDescuento
WHERE
	CodCliente = @clienteSeleccionado
	AND GETDATE() BETWEEN DescAplicaDesde AND DescAplicaHasta


-- Grupo
INSERT INTO @DESCUENTO_CLIENTE_PRODUCTO(CLIENTEID, PRODUCTOCODE, DESCUENTO, UNI_DESDE, UNI_HASTA, APLICA_OTROS, APLICA_BONIF, [STATUS], tipo, ProdDescGpoCod)
SELECT 
	@clienteSeleccionado AS CLIENTEID, CASE WHEN CodProducto IS NULL THEN '-1' ELSE CodProducto END AS PRODUCTOCODE, DescTotal AS DESCUENTO,CantDesde AS UNI_DESDE, CantHasta AS UNI_HASTA, CASE WHEN BusquedaContinua = 'NO' THEN 0 ELSE 1 END AS APLICA_OTROS, 1 AS APLICA_BONIF, [status] AS [STATUS],  CASE WHEN CodProducto IS NOT NULL THEN 4 WHEN ProdDescGpoCod IS NOT NULL THEN 5 ELSE 6 END AS tipo, ProdDescGpoCod
FROM 
	PolComDescuento
WHERE
	CliDescGpoCod = @codGrupoDescuento
	AND GETDATE() BETWEEN DescAplicaDesde AND DescAplicaHasta

-- Tabla
INSERT INTO @DESCUENTO_CLIENTE_PRODUCTO(CLIENTEID, PRODUCTOCODE, DESCUENTO, UNI_DESDE, UNI_HASTA, APLICA_OTROS, APLICA_BONIF, [STATUS], tipo, ProdDescGpoCod)
SELECT 
	@clienteSeleccionado AS CLIENTEID, CASE WHEN CodProducto IS NULL THEN '-1' ELSE CodProducto END AS PRODUCTOCODE, DescTotal AS DESCUENTO,CantDesde AS UNI_DESDE, CantHasta AS UNI_HASTA, CASE WHEN BusquedaContinua = 'NO' THEN 0 ELSE 1 END AS APLICA_OTROS, 1 AS APLICA_BONIF, [status] AS [STATUS], CASE WHEN CodProducto IS NOT NULL THEN 7 WHEN ProdDescGpoCod IS NOT NULL THEN 8 ELSE 9 END AS tipo, null
FROM 
	PolComDescuento
WHERE
	CodCliente IS NULL
	AND CliDescGpoCod IS NULL
	AND GETDATE() BETWEEN DescAplicaDesde AND DescAplicaHasta


-- Filtrar descuentos por jerarquia
DECLARE @descuento_filtrado TABLE(producto varchar(30), descuento int, unitsFrom int, unitsTo int, tipo int, ProdDescGpoCod varchar(40))

INSERT INTO @descuento_filtrado
SELECT 
	@productoSeleccionado AS producto,
	CAST(COALESCE(dc.DESCUENTO , dc2.DESCUENTO)AS DECIMAL(18,2))  as descuento,
	CAST(COALESCE(dc.UNI_DESDE, dc2.UNI_DESDE, 0) as INT) as unitsFrom,
	CAST(dc.UNI_HASTA as INT) as UnitsTo,
	dc.tipo,
	dc.ProdDescGpoCod
FROM 
	Producto 
	LEFT JOIN @DESCUENTO_CLIENTE_PRODUCTO dc	ON 
		dc.PRODUCTOCODE  = Producto.CodProducto  collate database_default
		AND (@cantidadIngresada IS NULL OR ((@cantidadIngresada >= dc.UNI_DESDE AND @cantidadIngresada < dc.UNI_HASTA) OR (dc.UNI_DESDE = 0 and dc.UNI_HASTA = 0) OR (dc.UNI_DESDE != 0 AND dc.UNI_HASTA < @cantidadIngresada AND dc.UNI_HASTA = 0 )))
	LEFT JOIN @DESCUENTO_CLIENTE_PRODUCTO dc2 ON
		dc2.ProdDescGpoCod = Producto.Grupo
		AND (@cantidadIngresada IS NULL OR ((@cantidadIngresada >= dc2.UNI_DESDE AND @cantidadIngresada < dc2.UNI_HASTA) OR (dc2.UNI_DESDE = 0 and dc2.UNI_HASTA = 0) OR (dc2.UNI_DESDE != 0 AND dc2.UNI_HASTA < @cantidadIngresada AND dc2.UNI_HASTA = 0 )))
WHERE
	Producto.CodProducto = @productoSeleccionado
ORDER BY 
	tipo


SELECT TOP 1
	producto,
	descuento, 
	unitsFrom,
	unitsTo,
	ProdDescGpoCod
FROM
	@descuento_filtrado df
WHERE 
	-- Filtrar por grupo de productos
	((df.tipo = 5 AND df.ProdDescGpoCod = @grupoProducto) OR 1 = 1)
END






GO
/****** Object:  StoredProcedure [dbo].[SP_ProductAndBonus]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
    
-- =============================================    
-- Author:  <Author,,Name>    
-- Create date: <Create Date,,>    
-- Description: <Description,,>    
-- =============================================    
CREATE  PROCEDURE [dbo].[SP_ProductAndBonus]     
 @clienteSeleccionado varchar(20) ,    
 @usuarioLogueado INT,
 @codCanal varchar(3),
 @codConjunto varchar(20)
AS    
BEGIN    
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	 SET NOCOUNT ON;    

	DECLARE @tAux AS TABLE (position INT, tcodproducto varchar(20), tcantReq INT, tcantBon  INT, PRIMARY KEY (tcodproducto, position))
	DECLARE @codGrupoPrecio varchar(20)
	DECLARE @codGrupoBonificacion varchar(20)


	-- Encontrar grupo de precio
	SET @codGrupoPrecio = coalesce( (SELECT DISTINCT GruPrecio FROM Conjuntos WHERE CodConjunto = @codConjunto)
									, (SELECT DISTINCT Precio FROM Cliente WHERE CodCliente = @clienteSeleccionado)
									, (SELECT DISTINCT Precio FROM Canal WHERE CodCanal= @codCanal))

	SET @codGrupoBonificacion = coalesce( (SELECT DISTINCT GruBonificacion FROM Conjuntos WHERE CodConjunto = @codConjunto)
									, (SELECT DISTINCT Bonificacion FROM Cliente WHERE CodCliente = @clienteSeleccionado)
									, (SELECT DISTINCT Bonificacion FROM Canal WHERE CodCanal= @codCanal))		

	------------
	-- PRODUCTOS
	------------
	CREATE TABLE #ListaPrecios(CodCanal varchar(3), CodProducto varchar(30), Precio float , [status] bit , dates datetime)

	-- Tabla
	INSERT INTO #ListaPrecios(CodCanal, CodProducto, Precio, [status], dates)
	SELECT 
		@codCanal as CodCanal, CodProducto, PrecioTotal as Precio, [status], PrecAplicaHasta as dates
	FROM
		PolComPrecios
	WHERE
		CodCliente = @clienteSeleccionado
		AND GETDATE() BETWEEN PrecAplicaDesde AND PrecAplicaHasta

    -- Grupo
	INSERT INTO #ListaPrecios(CodCanal, CodProducto, Precio, [status], dates)
	SELECT 
		@codCanal as CodCanal, CodProducto, PrecioTotal as Precio, [status], PrecAplicaHasta as dates
	FROM
		PolComPrecios
	WHERE 
		CliPrecioGpoCod = @codGrupoPrecio
		AND GETDATE() BETWEEN PrecAplicaDesde AND PrecAplicaHasta 
		AND NOT EXISTS(SELECT  * FROM ListaPrecios WHERE CodProducto = PolComPrecios.CodProducto collate DATABASE_DEFAULT)

	-- Cliente
	INSERT INTO #ListaPrecios(CodCanal, CodProducto, Precio, [status], dates)
	SELECT 
		@codCanal as CodCanal, CodProducto, PrecioTotal as Precio, [status], PrecAplicaHasta as dates
	FROM
		PolComPrecios
	WHERE 
		CodCliente IS NULL
		AND CliPrecioGpoCod IS NULL
		AND GETDATE() BETWEEN PrecAplicaDesde AND PrecAplicaHasta 
		AND NOT EXISTS(SELECT  * FROM ListaPrecios WHERE CodProducto = PolComPrecios.CodProducto collate DATABASE_DEFAULT)


	-----------------
	-- BONIFICACIONES
	-----------------
	CREATE TABLE #Bonificacion(CodBonificacion varchar(50), CodProducto varchar(30), CantReq int null, CantBon int null, Porc float null, Nego int null, Mostrar bit null, CodCanal varchar(5) null, [status] bit null, dates datetime null, tipo varchar(20))

	-- Tabla
	INSERT INTO #Bonificacion (CodBonificacion, CodProducto, CantReq, CantBon, Porc, Nego, Mostrar, CodCanal, [status], dates, tipo)
	SELECT 
		'' AS CodBonificacion, CodProducto AS CodProducto, CantMinima AS CantReq, BonProdCant AS CantBon, 0 AS Porc, CASE WHEN BonOpcional = 'No' THEN 0 ELSE 1 END AS Nego, 1 AS Mostrar, @codCanal AS CodCanal, [status] AS [STATUS], BonAplicaDesde AS dates, 'Tabla' AS tipo 
	FROM 
		PolComBonifica
	WHERE
		CodCliente = @clienteSeleccionado
		AND GETDATE() BETWEEN BonAplicaDesde AND BonAplicaHasta

	-- Grupo
	INSERT INTO #Bonificacion (CodBonificacion, CodProducto, CantReq, CantBon, Porc, Nego, Mostrar, CodCanal, [status], dates, tipo)
	SELECT DISTINCT 
		'' AS CodBonificacion, CodProducto AS CodProducto, CantMinima AS CantReq, BonProdCant AS CantBon, 0 AS Porc, CASE WHEN BonOpcional = 'No' THEN 0 ELSE 1 END AS Nego, 1 AS Mostrar, @codCanal AS CodCanal, [status] AS [STATUS], BonAplicaDesde AS dates, 'Grupo' AS stamp 
	FROM 
		PolComBonifica
	WHERE
		CliBonGpoCod = @codGrupoBonificacion
		AND GETDATE() BETWEEN BonAplicaDesde AND BonAplicaHasta

	-- Todo
	INSERT INTO #Bonificacion (CodBonificacion, CodProducto, CantReq, CantBon, Porc, Nego, Mostrar, CodCanal, [status], dates, tipo)
	SELECT 
		'' AS CodBonificacion, CodProducto AS CodProducto, CantMinima AS CantReq, BonProdCant AS CantBon, 0 AS Porc, CASE WHEN BonOpcional = 'No' THEN 0 ELSE 1 END AS Nego, 1 AS Mostrar, @codCanal AS CodCanal, [status] AS [STATUS], BonAplicaDesde AS dates, 'Todo' AS stamp
	FROM 
		PolComBonifica
	WHERE
		CodCliente IS NULL
		AND CliBonGpoCod IS NULL
		AND GETDATE() BETWEEN BonAplicaDesde AND BonAplicaHasta

	INSERT INTO @tAux
	SELECT
		RANK() OVER (PARTITION BY #Bonificacion.codproducto ORDER BY  #Bonificacion.CantReq), #Bonificacion.codproducto, #Bonificacion.cantReq, #Bonificacion.CantBon
	FROM     
	 #bonificacion
	 INNER JOIN producto ON producto.CodProducto = #Bonificacion.CodProducto COLLATE DATABASE_DEFAULT
	 --INNER JOIN [dbo].[fc_getCodLabGrupoLabUser] (@usuarioLogueado) AS GL ON (GL.codLab = Producto.CodLab OR GL.codlab = 'LET')  
	 INNER JOIN cliente ON cliente.CodCliente = @clienteSeleccionado    
	 LEFT JOIN mapeoCanal  ON mapeoCanal .codCliente = cliente.codCliente AND mapeoCanal.codLab =  Producto.CodLab    and MapeoCanal.status=0
	 --INNER JOIN productoHabilitacion ON productoHabilitacion.codProducto = Producto.CodProducto     
	 --INNER JOIN clienteHabilitacion  ON clienteHabilitacion.CodCliente = cliente.CodCliente AND clienteHabilitacion.nivelDeHabilitacion >= productoHabilitacion.nivelNecesario      
	WHERE
		#Bonificacion.status = 0 and producto.status=0	
		AND #Bonificacion.codCanal COLLATE DATABASE_DEFAULT = ISNULL(mapeoCanal.codCanal, cliente.codCanal)  COLLATE DATABASE_DEFAULT   

	 SELECT     
	 producto.CodProducto,     
	 producto.codLab,    
	 producto.Descripcion,     
	 producto.TasaIVA,     
	 producto.Psicotropico,  
	 #ListaPrecios.Precio,
	 laboratorio.descripcion as labName,
	 /*Boniicaciones: puede haber una o varias o ninguna*/    
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=1), '') as BonifReq1,
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=2), '') as BonifReq2,
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=3), '') as BonifReq3,
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=4), '') as BonifReq4,
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=5), '') as BonifReq5,
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=6), '') as BonifReq6,
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=7), '') as BonifReq7,
	 ISNULL((SELECT  CAST(tcantReq AS VARCHAR(10)) + '+' + CAST(tcantBon AS VARCHAR)  FROM @tAux  WHERE tCodProducto = producto.codproducto AND position=8), '') as BonifReq8,
     CASE 
		WHEN l.codProducto IS NOT NULL  THEN 'LANZAMIENTO'
		ELSE  ''
	 END as lanzamiento,
	 producto.CadenaFrio,
	 Producto.Muestra as StockLow

	FROM     
	 Producto    
	 --INNER JOIN [User] ON [User].codLab = Producto.codLab   
	 INNER JOIN [dbo].[fc_getCodLabGrupoLabUser] (@usuarioLogueado) AS GL ON (GL.codLab = Producto.CodLab OR GL.codlab = 'LET')  
	 INNER JOIN cliente ON cliente.CodCliente = @clienteSeleccionado    
	 LEFT JOIN mapeoCanal  ON mapeoCanal .codCliente = cliente.codCliente AND mapeoCanal.codLab =  Producto.CodLab  and MapeoCanal.status=0  
	 INNER JOIN productoHabilitacion ON productoHabilitacion.codProducto = Producto.CodProducto     
	 INNER JOIN clienteHabilitacion  ON clienteHabilitacion.CodCliente = cliente.CodCliente AND clienteHabilitacion.nivelDeHabilitacion >= productoHabilitacion.nivelNecesario      
	 INNER JOIN #ListaPrecios ON #ListaPrecios.CodProducto COLLATE DATABASE_DEFAULT = Producto.CodProducto COLLATE DATABASE_DEFAULT AND #ListaPrecios.codCanal COLLATE DATABASE_DEFAULT = ISNULL(mapeoCanal.codCanal, cliente.codCanal)  COLLATE DATABASE_DEFAULT  
     INNER JOIN Laboratorio ON Laboratorio.CodLab = Producto.CodLab
	 LEFT JOIN lanzamiento l ON 
		l.codproducto = producto.codproducto and 
		l.status =0 and 
		convert(date, dateadd(d, l.warningDuracionDias, l.dates)) >= convert(date, getdate()) 
    
	WHERE    
	 producto.status = 0     
	 AND #ListaPrecios.status = 0    
	 --AND [User].id = @usuarioLogueado    
	ORDER BY producto.Descripcion      

END    

GO
/****** Object:  StoredProcedure [dbo].[SP_TransferPedido]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
    
    
CREATE PROCEDURE [dbo].[SP_TransferPedido]    
    
AS    
BEGIN    
    
    
DECLARE @pedidosOnline AS TABLE ([id] INT, [CodInstalacion] INT)    
    
INSERT INTO @pedidosOnline    
    
SELECT [po].[Id], [po].[CodInstalacion]     
FROM [dbo].[PedidoOnline] [po] (NOLOCK)    
    
WHERE NOT EXISTS(SELECT 1 FROM [dbo].[Pedido] [p] (NOLOCK) WHERE [p].[CodInstalacion] = [po].[CodInstalacion] AND [p].[CodPedido] = [po].[Id])    
    
    
    
INSERT INTO [dbo].[Pedido]    
        ( [UserID] ,    
          [CodPedido] ,    
          [CodInstalacion] ,    
          [CodCliente] ,    
          [CodVendedor] ,    
          [exported] ,    
          [status] ,    
          [dates] ,    
          [Descuento] ,    
          [numeroOC] ,    
          [CodDireccion] ,    
          [TipoPedido] ,    
          [onlineUserid]    
        )    
SELECT    [po].[CodInstalacion] , -- UserID - int    
          [po].[Id] , -- CodPedido - int    
          [po].[CodInstalacion] , -- CodInstalacion - int    
          [po].[CodCliente] , -- CodCliente - varchar(10)    
          --'' , -- CodVendedor - varchar(5)    
   -- CASE WHEN (select top 1 codvendedor from clientevendedor where codcliente = po.codcliente and clientevendedor.status=0 ORDER BY codvendedor) IS NOT NULL THEN     
   -- (select top 1 codvendedor from clientevendedor where codcliente = po.codcliente and clientevendedor.status=0 ORDER BY codvendedor)    
   --ELSE ''    
   --END,    
    n.CodVendedor,
          0 , -- exported - bit    
          0 , -- status - bit    
          [po].[CreateDate] , -- dates - datetime    
          0 ,--[po].[Desc] , -- Descuento - float    
          '' , -- numeroOC - varchar(25)    
          [po].[CodDireccion] , -- CodDireccion - varchar(10)    
          NULL , -- TipoPedido - varchar(50)    
          [po].[CodUsuario]  -- onlineUserid - int    
FROM [dbo].[PedidoOnline] [po] (NOLOCK)    
INNER JOIN @pedidosOnline [po2] ON [po2].[id] = [po].[Id] AND [po2].[CodInstalacion] = [po].[CodInstalacion]    
inner join _Net_UserNetOrderOnline [n] on po.CodUsuario  = n.Id
    
    
INSERT INTO [dbo].[PedidoDetalle]    
        ( [UserID] ,    
          [CodPedido] ,    
          [CodProducto] ,    
          [Cantidad] ,    
          [CantBonif] ,    
          [PrecioLista] ,    
          [PrecioVenta] ,    
          [Descuento] ,    
          [status] ,    
          [dates]     
        )    
SELECT    [po2].[CodInstalacion] , -- UserID - int    
          [pod].[PedidoOnlineId] , -- CodPedido - int    
          [pod].[CodProducto] , -- CodProducto - varchar(30)    
          [pod].[Units] , -- Cantidad - int    
          [pod].[Bonif] , -- CantBonif - int    
          CONVERT(FLOAT,REPLACE([pod].[Precio],',','.')) , -- PrecioLista - float
          CONVERT(FLOAT,REPLACE([pod].[Precio],',','.')) , -- PrecioVenta - float 
          [pod].[Desc] , -- Descuento - float    
          0 , -- status - bit    
          GETDATE()  -- dates - datetime    
    
FROM [dbo].[PedidoOnlineDetalle] [pod] (NOLOCK)    
INNER JOIN @pedidosOnline [po2] ON [po2].[id] = [pod].[PedidoOnlineId]     
    
    
    
END
GO
/****** Object:  StoredProcedure [dbo].[SP_UserProjectView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[SP_UserProjectView]
	@page int = NULL,
	@pageRows int = NULL,
	@filters nvarchar(max) = NULL
AS
BEGIN
	-- SP_EmptyTemplate @page = 1

	SET NOCOUNT ON;
	
	IF @page IS NULL BEGIN SET @page = (SELECT 1) END 
	IF @pageRows IS NULL BEGIN SET @pageRows = 100 END 
	
	DECLARE @minRow INT = (SELECT ((@page - 1) * @pageRows) + 1)
	DECLARE @maxRow INT = (SELECT ((@page - 1) * @pageRows) + @pageRows)

	SELECT * FROM (
		SELECT 
			ROW_NUMBER() OVER (ORDER BY u.Id) AS [Row]
			, 1 AS Id
			, u.Id AS UserId
			, 1 AS ProjectId
			, 'All' AS ProjectDesc
		FROM [User] u
		--INNER JOIN Project p ON p.Id = up.ProjectId
	) aa
	WHERE 1=1
	AND aa.[Row] BETWEEN @minRow AND @maxRow
	--AND (@filters IS NULL OR (
	--	aa.Id = dbo.GetFilterValue(@filters, 'Id')
	--))
	--AND (@filters IS NULL OR (
	--	aa.UserId = dbo.GetFilterValue(@filters, 'UserId')
	--))
	

END

/****** Object:  Table [dbo].[PedidoOnline]    Script Date: 10/12/2020 00:41:37 ******/
SET ANSI_NULLS ON
GO
/****** Object:  StoredProcedure [dbo].[SP_UserView]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[SP_UserView]
	@page int = NULL,
	@pageRows int = NULL,
	@filters nvarchar(max) = NULL
AS
BEGIN
	-- SP_EmptyTemplate @page = 1
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;
	
	IF @page IS NULL BEGIN SET @page = (SELECT 1) END 
	IF @pageRows IS NULL BEGIN SET @pageRows = 100 END 
	
	DECLARE @minRow INT = (SELECT ((@page - 1) * @pageRows) + 1)
	DECLARE @maxRow INT = (SELECT ((@page - 1) * @pageRows) + @pageRows)

	SELECT * FROM (
		SELECT 
			ROW_NUMBER() OVER (ORDER BY u.Id) AS [Row]
			, u.*
			, r.Description AS RolDesc
			, Cliente.Nombre AS DescCliente
			, 1 AS projectId
			, 'All' AS projectDesc
		FROM [User] u
		LEFT JOIN Rol r ON r.Id = u.RolId
		LEFT JOIN Cliente ON u.codCliente = Cliente.CodCliente
	) aa
	WHERE 1=1
	AND aa.[Row] BETWEEN @minRow AND @maxRow
	AND (@filters IS NULL OR (
		--aa.Id = dbo.GetFilterValue(@filters, 'Id')
		aa.Id = replace(@filters, 'Id = ', '')
	))
	

END

GO
/****** Object:  StoredProcedure [dbo].[svc_InExcelDetailsVendidoLeteragoS/N]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE  PROCEDURE [dbo].[svc_InExcelDetailsVendidoLeteragoS/N] (

	@fileId int,
	@codBarra varchar(MAX),
	@codCliente varchar(MAX),
	@lote varchar(MAX),
	@cantidad int
	) AS

BEGIN
	DECLARE
	@Vendido varchar(MAX)
	SET @Vendido = '';


	IF EXISTS 
		(SELECT TOP 1
		codProducto,
 		codCliente,
		lote,cantidad
		FROM clienteLote 
		WHERE
		codProducto = (SELECT CodProducto FROM Producto WHERE CodBar like @codBarra) AND
		codCliente like @codCliente AND
		lote like @lote AND
		cantidad >= @cantidad )
			BEGIN
				SET @Vendido = 'SI';
			END
	ELSE 
			BEGIN
				SET @Vendido = 'NO';
			END

	select @Vendido  
END
GO
/****** Object:  StoredProcedure [dbo].[svc_saveIncommingExcelFile]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[svc_saveIncommingExcelFile](
	
	@fileName varchar(500),
	@date	datetime,
	@addressfrom	varchar(1000),
	@path varchar(500)
	) AS
BEGIN

	INSERT INTO _inExcelFiles(
		fileName,
		date,
		addressfrom,
		path
		)
	VALUES(
		@fileName,
		@date,
		@addressfrom,
		@path
		)

	select SCOPE_IDENTITY() as id
END
GO
/****** Object:  StoredProcedure [dbo].[svc_UpdateStatusExcelFile]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

create  PROCEDURE [dbo].[svc_UpdateStatusExcelFile] (
	
	@status int,
	@fileId int,
	@path varchar(500),
	@error varchar(max)
	) AS

BEGIN
	IF(@fileId!=0)
	BEGIN
				UPDATE _inExcelFiles 
				SET procesado = @status , path = @path, error = @error
				WHERE fileId = @fileId
	END
		select 1 as id
END

GO
/****** Object:  StoredProcedure [dbo].[VT_CONTROL]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

/* Restore proc. body: VT_CONTROL */
CREATE PROCEDURE [dbo].[VT_CONTROL] 
 as


declare @desdeFecha datetime
SET @desdeFecha = (select getdate () -10)


CREATE table #tmpPedidos
(
 userid int,
 codpedidoDesde int,
 codpedidoHasta int
)

insert into #tmpPedidos(userid, codpedidodesde, codpedidohasta)

select
                userid,
                (select max(codpedido) from pedido p2 where p2.userid = pedido.userid and p2.codPedido < pedido.codPedido-1),
                codPedido
from pedido
where
                dates >= @desdefecha AND
                not exists(SELECT * FROM pedido p2 where p2.userid = pedido.userid and p2.codPedido = pedido.codPedido-1)

delete from #tmpPedidos where codpedidodesde IS NULL

select name, #tmpPedidos.userid, codpedidodesde, codpedidohasta
from #tmpPedidos
     inner join _net_user on
                _net_user.userid = #tmpPedidos.userid
order by #tmpPedidos.userid, codpedidodesde

DROP TABLE #tmpPedidos
GO
/****** Object:  StoredProcedure [dbo].[Web_Net_GetEfficiencyEntityData]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[Web_Net_GetEfficiencyEntityData]      
(      
 @entityTypeCode INT = 0,    
 @installCode INT = 0,    
 @clientCode VARCHAR(50) = '',    
 @sellerCode VARCHAR(50) = '',    
 @maxRows INT = 100000,    
 @dateFrom VARCHAR(80) = '',    
 @dateTo VARCHAR(80) = '',
@webUserCode INT = 0
)                   
AS                   
BEGIN    
  
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED 

/**FORTEST**/    
--DECLARE @dateFrom VARCHAR(80) = '' --DEFAULT ''    
--DECLARE @dateTo VARCHAR(80) = ''--DEFAULT ''    
--DECLARE @entityTypeCode INT = 0 --DEFAULT 0    
--DECLARE @maxRows INT = 1000000 --DEFAULT 100000    
--DECLARE @sellerCode VARCHAR(50) = '' --DEFAULT ''    
--DECLARE @clientCode VARCHAR(50) = '' --DEFAULT 0    
--DECLARE @installCode INT = 0 --DEFAULT 0
--DECLARE @webUserCode INT = 0

/*NOTE: SI SE INCORPORA INVENTARIO DESCOMENTAR EL UNION FINAL (6) DE LA SUB-QUERY Y SETEAR EL @ENTITY_QUANTITY A 6, SI SE AGREGAN MAS ENTIDADES AUMENTAR EL NUMERO DE LA VARIABLE*/

DECLARE @ENTITY_QUANTITY INT = 5    
DECLARE @SLICED_RESULT INT = (@maxRows / @ENTITY_QUANTITY)

/*SI LA ENTIDAD SELECCIONADA ES UNICA LE OTORGO EL TOTAL DE MAXROWS*/
IF (@entityTypeCode != 0)
BEGIN
       SET @SLICED_RESULT = @maxRows
END

/*SI LOS FILTROS DE FECHA ESTAN ACTIVOS CONVIERTO EL VARCHAR A UNA FECHA VALIDA SI NO LAS SETEO CON DEFAULT DESDE EL TIEMPO 0 A EL DÍA DE HOY*/
    
IF (@dateFrom != '')
BEGIN
       SET @dateFrom = CAST(CONVERT(VARCHAR, @dateFrom + ' 00:00:00', 101) AS DATETIME)
END

IF(@dateTo != '')
BEGIN
       SET @dateTo = CAST(CONVERT(VARCHAR, @dateTo + ' 23:59:59', 101) AS DATETIME)    
END

/*SI NO HAY FECHA DESDE SE SETEA EL ULTIMO ANIO, Y SI SE SELECCIONO LA FECHA HASTA PERO NO DESDE SE LE RESTA UN ANIO*/
IF (@dateFrom = '' AND @dateTo = '')
BEGIN
       SET @dateFrom = DATEADD(YEAR, -1, GETDATE())
END
ELSE IF (@dateFrom = '' AND @dateTo != '')
BEGIN
       SET @dateFrom = DATEADD(YEAR, -1, @dateTo)
END

IF(@dateTo = '')
BEGIN
       SET @dateTo = CAST(CONVERT(VARCHAR, GETDATE(), 101) AS DATETIME)    
END

/*SELECT @dateFrom, @dateTo*/

SELECT * INTO #efficiencyTmp FROM (
       
/*********VISITA : TIPO 1*********/    
    
    
SELECT TOP(@SLICED_RESULT)    
 CAST([GD].[entityCode] AS VARCHAR(50)) AS [entityCode],    
 [GD].[entityType] AS [entityTypeCode],    
 'Visita' AS [entityTypeName],
[internalIndex] = ROW_NUMBER() OVER (ORDER BY [V].[fechaHora] ASC),
[GD].codinstalacion  AS [installCode],
ISNULL('Importe pedido: ' + CAST([V].[importePedido] AS VARCHAR) + ' | Observaciones: ' + [V].[observaciones], 'No hemos podido recuperar más datos de la Visita') AS [description],
'{'+ ' "branchOffice": '+[V].[SUCURSAL]+' ' +'}' AS [genericData],
ISNULL(CONVERT(VARCHAR, [V].[fechahora], 121), CONVERT(VARCHAR, [GD].[dates], 121)) AS [date],    
 ISNULL([V].[codcliente], '') AS [clientCode],    
 [Client].[Nombre] AS [clientName],    
 [Client].[RazonSocial] AS [clientBusinessName],
[Client].[CalleNum] AS [clientStreetOrZip],
[Client].[Localidad] AS [clientLocation],
[Client].[Provincia] AS [clientState],
[Client].[Telefono] AS [clientPhone],
[Client].[CodVendedor] AS [clientSellerCode],
CAST('{' + '"generic1": "' + RTRIM(ISNULL([Client].[GENERICO1], '')) +'", '+ '"generic2": "' + RTRIM(ISNULL([Client].[GENERICO2], '')) +'", '+ '"generic3": "'+ RTRIM(ISNULL([Client].[GENERICO3], '')) + '" }' AS VARCHAR(200)) AS [clientGenerics],
ISNULL([V].[codVendedor], '') AS [sellerCode],    
 [Seller].[Nombre] AS [sellerName],
[Seller].[CodLab] AS [sellerLaboratoryCode],
CONVERT(VARCHAR, [Seller].[dates], 121) AS [sellerInitialDate],
'' AS [detailsPageURL] , 
 [GD].[geox] AS [geoY],    
 [GD].[geoy] AS [geoX],    
 ISNULL([presition], 100) AS [precision]
    
FROM    
 [geodata] [GD]    
 INNER JOIN [DBO].[Visita] [V]     
  ON [V].[codcliente] IS NOT NULL  
  AND [GD].[entityCode] = CAST([V].[codcliente] AS VARCHAR(80)) + '_' + CONVERT(VARCHAR, v.[fechahora], 120)    
  AND [GD].[codinstalacion] = [V].[CodInstalacion]    
 INNER JOIN [DBO].[Cliente] [Client] ON [V].[codcliente] = [Client].[CodCliente]    
 INNER JOIN [DBO].[Vendedor] [Seller] ON [V].[codVendedor] = [Seller].[CodVendedor]
  
WHERE    
 ([GD].[geox] IS NOT NULL AND [GD].[geoy] IS NOT NULL)    
 AND (([GD].[entityType] = 1 AND @entityTypeCode = 0) OR ([GD].[entityType] = 1 AND @entityTypeCode = 1))
AND [GD].[presition] < 100
AND (@sellerCode = '' OR (@sellerCode = [V].[codVendedor]))    
 AND (@clientCode = '' OR (@clientCode = [V].[codcliente]))    
 AND ((@dateFrom = '' AND @dateTo = '') OR ([V].[fechahora] BETWEEN @dateFrom AND @dateTo))    
 AND (@installCode = 0 OR (@installCode = [GD].[codinstalacion]))    

    
UNION ALL     
      
/*********COBRANZA : TIPO 2 *********/    
    
SELECT TOP(@SLICED_RESULT)
CAST([GD].[entityCode] AS VARCHAR(50)) AS [entityCode],    
 [GD].[entityType] AS [entityTypeCode],    
 'Notificación de Cobranza' AS [entityTypeName],
[internalIndex] = ROW_NUMBER() OVER (ORDER BY [NC].[fechaHora] ASC),
[GD].codinstalacion  AS [installCode],
ISNULL('N° Recibo: ' + CAST([NC].[nroRecibo] AS VARCHAR) + ' | Cobrado en Efectivo: ' + CAST([NC].[cobradoEfectivo] AS VARCHAR) + ' | Cobrado en Cheque: ' + CAST([NC].[cobradoCheque] AS VARCHAR) + ' | Cobrado en Diferido: ' + CAST([NC].[cobradoChequeDiferido] AS VARCHAR), 'No hemos podido recuperar más datos de la Notificación de Cobranza') AS [description],
'{'+'}' AS [genericData],
ISNULL(CONVERT(VARCHAR, [NC].[fechahora], 121), CONVERT(VARCHAR, [GD].[dates], 121)) AS [date],    
 ISNULL([NC].[codcliente], '') AS [clientCode],    
 [Client].[Nombre] AS [clientName],    
 [Client].[RazonSocial] AS [clientBusinessName],
[Client].[CalleNum] AS [clientStreetOrZip],
[Client].[Localidad] AS [clientLocation],
[Client].[Provincia] AS [clientState],
[Client].[Telefono] AS [clientPhone],
[Client].[CodVendedor] AS [clientSellerCode],
CAST('{' + '"generic1": "' + RTRIM(ISNULL([Client].[GENERICO1], '')) +'", '+ '"generic2": "' + RTRIM(ISNULL([Client].[GENERICO2], '')) +'", '+ '"generic3": "'+ RTRIM(ISNULL([Client].[GENERICO3], '')) + '" }' AS VARCHAR(200)) AS [clientGenerics],
ISNULL([NC].[codVendedor], '') AS [sellerCode],    
 [Seller].[Nombre] AS [sellerName],
[Seller].[CodLab] AS [sellerLaboratoryCode],
CONVERT(VARCHAR, [Seller].[dates], 121) AS [sellerInitialDate],
'' AS [detailsPageURL] , 
 [GD].[geox] AS [geoY],    
 [GD].[geoy] AS [geoX],    
 ISNULL([presition], 100) AS [precision]
    
FROM    
 [geodata] [GD]    
 INNER JOIN [DBO].[NotificacionCobranza] [NC]     
  ON  [GD].[entityCode] = CAST([NC].[codcliente] AS VARCHAR(80)) + '_' + CONVERT(VARCHAR, [NC].[fechahora], 120) --no se sabe si es la composicion ya que hoy no existen datos en geodata con tipo 2 pero al ser igual a visita se formatea igual    
  AND [GD].[codinstalacion] = [NC].[CodInstalacion]    
 INNER JOIN [DBO].[Cliente]  [Client] ON [NC].[codcliente] = [Client].[CodCliente]    
 INNER JOIN [DBO].[Vendedor] [Seller] ON [NC].[codVendedor] = [Seller].[CodVendedor]    
    
WHERE    
 ([GD].[geox] IS NOT NULL AND [GD].[geoy] IS NOT NULL)    
 AND (([GD].[entityType] = 2 AND @entityTypeCode = 0) OR ([GD].[entityType] = 2 AND @entityTypeCode = 2))
AND [GD].[presition] < 100
AND (@sellerCode = '' OR (@sellerCode = [NC].[codVendedor]))    
 AND (@clientCode = '' OR (@clientCode = [NC].[codcliente]))    
 AND ((@dateFrom = '' AND @dateTo = '') OR ([NC].[fechahora] BETWEEN @dateFrom AND @dateTo))    
 AND (@installCode = 0 OR (@installCode = [GD].[codinstalacion]))    
    
UNION ALL     
    
/*********PEDIDOS : TIPO 3*********/    
    
SELECT TOP(@SLICED_RESULT) 
  CAST([GD].[entityCode] AS VARCHAR(50)) AS [entityCode],    
 [GD].[entityType] AS [entityTypeCode],    
 'Pedido' AS [entityTypeName],
[internalIndex] = ROW_NUMBER() OVER (ORDER BY [P].[dates] ASC),
[GD].codinstalacion  AS [installCode],
'' AS [description],  
 '{'+'}' AS [genericData],
ISNULL(CONVERT(VARCHAR, [P].[dates], 121), CONVERT(VARCHAR, [GD].[dates], 121)) AS [date],    
 ISNULL([P].[codcliente], '') AS [clientCode],    
 [Client].[Nombre] AS [clientName],    
 [Client].[RazonSocial] AS [clientBusinessName],
[Client].[CalleNum] AS [clientStreetOrZip],
[Client].[Localidad] AS [clientLocation],
[Client].[Provincia] AS [clientState],
[Client].[Telefono] AS [clientPhone],
[Client].[CodVendedor] AS [clientSellerCode],
CAST('{' + '"generic1": "' + RTRIM(ISNULL([Client].[GENERICO1], '')) +'", '+ '"generic2": "' + RTRIM(ISNULL([Client].[GENERICO2], '')) +'", '+ '"generic3": "'+ RTRIM(ISNULL([Client].[GENERICO3], '')) + '" }' AS VARCHAR(200)) AS [clientGenerics],
ISNULL([P].[codVendedor], '') AS [sellerCode],    
 [Seller].[Nombre] AS [sellerName],
[Seller].[CodLab] AS [sellerLaboratoryCode],
CONVERT(VARCHAR, [Seller].[dates], 121) AS [sellerInitialDate],
'../Pages/PedidoView.aspx?userID='+CONVERT(VARCHAR, p.codInstalacion) +'&codPedido=' + CONVERT(VARCHAR, p.codPedido) AS [detailsPageURL], 
 [GD].[geox] AS [geoY],    
 [GD].[geoy] AS [geoX],    
 ISNULL([presition], 100) AS [precision]
    
FROM    
 [geodata] [GD]    
 INNER JOIN [DBO].[Pedido] [P]     
  ON [GD].[entityType] = 3 AND CONVERT(INT, CONVERT(FLOAT,[GD].[entityCode])) = [P].[codPedido]  
  AND [GD].[codinstalacion] = [P].[CodInstalacion]    
 INNER JOIN [DBO].[Cliente] [Client] ON [P].[codcliente] = [Client].[CodCliente]    
 INNER JOIN [DBO].[Vendedor] [Seller] ON [P].[codVendedor] = [Seller].[CodVendedor]    
    
WHERE    
 ([GD].[geox] IS NOT NULL AND [GD].[geoy] IS NOT NULL)    
 AND (([GD].[entityType] = 3 AND @entityTypeCode = 0) OR ([GD].[entityType] = 3 AND @entityTypeCode = 3))
AND [GD].[presition] < 100
AND (@sellerCode = '' OR (@sellerCode = [P].[CodVendedor]))    
 AND (@clientCode = '' OR (@clientCode = [P].[codcliente]))    
 AND ((@dateFrom = '' AND @dateTo = '') OR ([P].[dates] BETWEEN @dateFrom AND @dateTo))    
 AND (@installCode = 0 OR (@installCode = [GD].[codinstalacion]))    
    
UNION ALL     
    
/*********RECIBO : TIPO 4*********/    
    
SELECT TOP(@SLICED_RESULT)
CAST([GD].[entityCode] AS VARCHAR(50)) AS [entityCode],    
 [GD].[entityType] AS [entityTypeCode],    
 'Recibo' AS [entityTypeName],
[internalIndex] = ROW_NUMBER() OVER (ORDER BY [R].[dates] ASC),
[GD].codinstalacion  AS [installCode],
ISNULL('Valor: ' + CAST([R].[totalValor] AS VARCHAR) + ' | Documentado: ' + CAST([R].[totalDocumento] AS VARCHAR), 'No hemos podido recuperar más datos del Recibo') AS [description],  
 '{'+'}' AS [genericData],
ISNULL(CONVERT(VARCHAR, [R].[dates], 121), CONVERT(VARCHAR, [GD].[dates], 121)) AS [date],    
 ISNULL([R].[codcliente], '') AS [clientCode],    
 [Client].[Nombre] AS [clientName],    
 [Client].[RazonSocial] AS [clientBusinessName],
[Client].[CalleNum] AS [clientStreetOrZip],
[Client].[Localidad] AS [clientLocation],
[Client].[Provincia] AS [clientState],
[Client].[Telefono] AS [clientPhone],
[Client].[CodVendedor] AS [clientSellerCode],
CAST('{' + '"generic1": "' + RTRIM(ISNULL([Client].[GENERICO1], '')) +'", '+ '"generic2": "' + RTRIM(ISNULL([Client].[GENERICO2], '')) +'", '+ '"generic3": "'+ RTRIM(ISNULL([Client].[GENERICO3], '')) + '" }' AS VARCHAR(200)) AS [clientGenerics],
ISNULL([R].[codVendedor], '') AS [sellerCode],    
 [Seller].[Nombre] AS [sellerName],
[Seller].[CodLab] AS [sellerLaboratoryCode],
CONVERT(VARCHAR, [Seller].[dates], 121) AS [sellerInitialDate],
'../Pages/CobranzasView.aspx?codInstalacion='+CONVERT(VARCHAR, r.codInstalacion) +'&codRecibo=' + CONVERT(VARCHAR, r.codRecibo) + '&codVendedor=' + r.codVendedor + '&codCliente=' + r.codCliente AS [detailsPageURL], 
 [GD].[geox] AS [geoY],    
 [GD].[geoy] AS [geoX],    
 ISNULL([presition], 100) AS [precision]
    
FROM    
 [geodata] [GD]    
 INNER JOIN [DBO].[Recibo] [R]     
  ON [GD].[entityType] = 4 AND CONVERT(INT, CONVERT(FLOAT,[GD].[entityCode])) = [R].[codRecibo]  
  AND [GD].[codinstalacion] = [R].[CodInstalacion]    
 INNER JOIN [DBO].[Cliente] [Client] ON [R].[codcliente] = [Client].[CodCliente]    
 INNER JOIN [DBO].[Vendedor] [Seller] ON [R].[codVendedor] = [Seller].[CodVendedor]    
    
WHERE    
 ([GD].[geox] IS NOT NULL AND [GD].[geoy] IS NOT NULL)    
 AND (([GD].[entityType] = 4 AND @entityTypeCode = 0) OR ([GD].[entityType] = 4 AND @entityTypeCode = 4))
AND [GD].[presition] < 100
AND (@sellerCode = '' OR (@sellerCode = [R].[codVendedor]))    
 AND (@clientCode = '' OR (@clientCode = [R].[codcliente]))    
 AND ((@dateFrom = '' AND @dateTo = '') OR ([R].[dates] BETWEEN @dateFrom AND @dateTo))    
 AND (@installCode = 0 OR (@installCode = [GD].[codinstalacion]))    
    
UNION ALL     
    
/*********DEVOLUCION : TIPO 5 *********/    
    
SELECT TOP(@SLICED_RESULT)
CAST([GD].[entityCode] AS VARCHAR(50)) AS [entityCode],    
 [GD].[entityType] AS [entityTypeCode],    
 'Devolución' AS [entityTypeName],
[internalIndex] = ROW_NUMBER() OVER (ORDER BY [D].[dates] ASC),
[GD].codinstalacion  AS [installCode],
ISNULL('N° Factura: ' + CAST([D].[nrofactura] AS VARCHAR) + ' | Sucursal: ' + CAST([D].[sucursal] AS VARCHAR)+ ' | N° Reclamo: ' + CAST([D].[nroReclamo] AS VARCHAR), 'No hemos podido recuperar más datos de la Devolución') AS [description],   
 '{'+'}' AS [genericData],
ISNULL(CONVERT(VARCHAR, [D].[dates], 121), CONVERT(VARCHAR, [GD].[dates], 121)) AS [date],    
 ISNULL([D].[codcliente], '') AS [clientCode],    
 [Client].[Nombre] AS [clientName],    
 [Client].[RazonSocial] AS [clientBusinessName],
[Client].[CalleNum] AS [clientStreetOrZip],
[Client].[Localidad] AS [clientLocation],
[Client].[Provincia] AS [clientState],
[Client].[Telefono] AS [clientPhone],
[Client].[CodVendedor] AS [clientSellerCode],
CAST('{' + '"generic1": "' + RTRIM(ISNULL([Client].[GENERICO1], '')) +'", '+ '"generic2": "' + RTRIM(ISNULL([Client].[GENERICO2], '')) +'", '+ '"generic3": "'+ RTRIM(ISNULL([Client].[GENERICO3], '')) + '" }' AS VARCHAR(200)) AS [clientGenerics],
ISNULL([D].[codVendedor], '') AS [sellerCode],    
 [Seller].[Nombre] AS [sellerName],
[Seller].[CodLab] AS [sellerLaboratoryCode],
CONVERT(VARCHAR, [Seller].[dates], 121) AS [sellerInitialDate],
'../Pages/DevolucionView.aspx?codInstalacion='+CONVERT(VARCHAR, d.codInstalacion) +'&codDevolucion=' + CONVERT(VARCHAR, d.codDevolucion) AS [detailsPageURL], 
 [GD].[geox] AS [geoY],    
 [GD].[geoy] AS [geoX],    
 ISNULL([presition], 100) AS [precision]
    
FROM    
 [geodata] [GD]    
 INNER JOIN [DBO].[Devolucion] [D]     
  ON [GD].[entityType] = 5 AND CONVERT(INT, CONVERT(FLOAT,[GD].[entityCode])) =[D].[codDevolucion]  
  AND [GD].[codinstalacion] = [D].[CodInstalacion]    
 INNER JOIN [DBO].[Cliente] [Client] ON [D].[codcliente] = [Client].[CodCliente]    
 INNER JOIN [DBO].[Vendedor] [Seller] ON [D].[codVendedor] = [Seller].[CodVendedor]    
    
WHERE    
 ([GD].[geox] IS NOT NULL AND [GD].[geoy] IS NOT NULL)    
 AND (([GD].[entityType] = 5 AND @entityTypeCode = 0) OR ([GD].[entityType] = 5 AND @entityTypeCode = 5))
AND [GD].[presition] < 100
AND (@sellerCode = '' OR (@sellerCode = [D].[CodVendedor]))    
 AND (@clientCode = '' OR (@clientCode = [D].[codcliente]))    
 AND ((@dateFrom = '' AND @dateTo = '') OR ([D].[dates] BETWEEN @dateFrom AND @dateTo))    
 AND (@installCode = 0 OR (@installCode = [GD].[codinstalacion]))

/*
UNION ALL    
    
/*********INVENTARIO : TIPO 6*********/    
    
    
SELECT TOP(@SLICED_RESULT) 
 CAST([GD].[entityCode] AS VARCHAR(50)) AS [entityCode],    
 [GD].[entityType] AS [entityTypeCode],    
 'Inventario' AS [entityTypeName],
[internalIndex] = ROW_NUMBER() OVER (ORDER BY [I].[dates] ASC),
[GD].codinstalacion  AS [installCode],
ISNULL('Cod. Inventario: ' + CAST([I].[codInventario] AS VARCHAR), 'No hemos podido recuperar más datos del Inventario') AS [description],     
 '{'+'}' AS [genericData],
ISNULL(CONVERT(VARCHAR, [I].[dates], 121), CONVERT(VARCHAR, [GD].[dates], 121)) AS [date],    
 ISNULL([I].[codcliente], '') AS [clientCode],    
 [Client].[Nombre] AS [clientName],    
 [Client].[RazonSocial] AS [clientBusinessName],
[Client].[CalleNum] AS [clientStreetOrZip],
[Client].[Localidad] AS [clientLocation],
[Client].[Provincia] AS [clientState],
[Client].[Telefono] AS [clientPhone],
[Client].[CodVendedor] AS [clientSellerCode],
CAST('{' + '"generic1": "' + RTRIM(ISNULL([Client].[GENERICO1], '')) +'", '+ '"generic2": "' + RTRIM(ISNULL([Client].[GENERICO2], '')) +'", '+ '"generic3": "'+ RTRIM(ISNULL([Client].[GENERICO3], '')) + '" }' AS VARCHAR(200)) AS [clientGenerics],
'No corresponde' AS [sellerCode],    
 '' AS [sellerName],
'' AS [sellerLaboratoryCode],
'' AS [sellerInitialDate],
'../Pages/InventariosView.aspx?userid='+ CONVERT(VARCHAR, i.codInstalacion) +'&codInventario=' + CONVERT(VARCHAR, i.codInventario) AS [detailsPageURL], 
 [GD].[geox] AS [geoY],    
 [GD].[geoy] AS [geoX],    
 ISNULL([presition], 100) AS [precision]
    
FROM    
 [geodata] [GD]    
 INNER JOIN [DBO].[Inventario] [I]     
  ON [GD].[entityType] = 6 AND CONVERT(INT, CONVERT(FLOAT,[GD].[entityCode])) = [I].[codInventario]  
  AND [GD].[codinstalacion] = [I].[CodInstalacion]    
 INNER JOIN [DBO].[Cliente] [Client] ON [I].[codcliente] = [Client].[CodCliente]    
    
WHERE    
 ([GD].[geox] IS NOT NULL AND [GD].[geoy] IS NOT NULL)    
 AND (([GD].[entityType] = 6 AND @entityTypeCode = 0) OR ([GD].[entityType] = 6 AND @entityTypeCode = 6))
AND [GD].[presition] < 100
AND @sellerCode = ''    
 AND (@clientCode = '' OR (@clientCode = [I].[codcliente]))    
 AND ((@dateFrom = '' AND @dateTo = '') OR ([I].[dates] BETWEEN @dateFrom AND @dateTo))    
 AND (@installCode = 0 OR (@installCode = [GD].[codinstalacion]))    

*/

) AS tmp


/*APPLY LOGGED USER FILTER*/

IF((SELECT COUNT(*) FROM dbo._Net_WebUserScope wus WHERE wus.WebUserID = @webUserCode) > 0)
BEGIN

       SELECT DISTINCT 
              [wus].UserID AS [CodInstalacion]
              --u.UserID AS CodInstalacion
       INTO #filteredICodes
       FROM
              [DBO].[_Net_WebUserScope] [wus]
       --INNER JOIN [DBO].[_Net_User] [u] ON [u].UserID = [wus].UserID
       WHERE
              wus.WebUserID = @webUserCode

       SELECT * FROM #efficiencyTmp [ET]
       INNER JOIN #filteredICodes [FC] ON [ET].[installCode] = [FC].CodInstalacion
       ORDER BY [date]

END
ELSE
BEGIN

       SELECT * FROM #efficiencyTmp order by [date]

END

DROP TABLE #efficiencyTmp
    
END
GO
/****** Object:  StoredProcedure [dbo].[ws_EstadoCliente]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

--ws_EstadoCliente 1,'9385'
CREATE PROCEDURE [dbo].[ws_EstadoCliente](@codInstalacion INT, @codCliente VARCHAR(50)) AS
BEGIN	
	
	SELECT 
	  [pedi_codi] as [Codigo]
      ,[pedi_nume] as [Num]
      ,[pedi_sucur] as [Suc]
      ,[FechaPedido] [Fecha]
      ,[Fecha_auto] [Fecha Auto]
      ,[cliente] 
      ,left([nombre], 25) as nombre
      ,[estado]
      ,[factu_codi] as [f.codi]
      ,[factu_nume] [Factura]
      ,[factu_sucur]  [F.SUC]
      ,[Fecha_factura] [Fecha]
      ,[FechaEntregaFactura] [Entrega]
  

	FROM
		clienteEstado
	WHERE
		cliente = @codcliente 
	ORDER BY dates

	--FOR JSON PATH
	

END
GO
/****** Object:  StoredProcedure [dbo].[ws_EstadoPedido]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ws_EstadoPedido](@codInstalacion INT, @codCliente VARCHAR(50), @codPedido INT) AS
BEGIN	
	SELECT  
		p.codCliente,
		p.codInstalacion,
		p.codPedido,
		cliente.Nombre as nombreCliente,
		pd.codProducto,
		producto.descripcion as nombreProducto,
		cantidad,
		cantBonif,
		precioLista, 
		isnull(pd.descuento, 0.0) as descuento,
		ISNULL(CONVERT(varchar(10), pde.estado), 'PENDIENTE') as estado

	FROM
		pedido p
		INNER JOIN pedidoDetalle pd ON pd.userid = p.codinstalacion and pd.codpedido = p.codpedido
		INNER JOIN producto ON producto.codProducto = pd.codProducto
		INNER JOIN cliente ON cliente.codCliente = p.codCliente
		LEFT JOIN PedidoDetalleEstado pde ON pde.userid = pd.userid and pde.codpedido = pd.codpedido and pde.codProducto = pd.codProducto
	WHERE
		p.codinstalacion = @codinstalacion AND
		p.codcliente = @codcliente AND 		
		p.codPedido = @codPedido
	ORDER BY producto.descripcion

	--FOR JSON PATH
	
	

END

GO
/****** Object:  StoredProcedure [dbo].[ws_execute]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ws_execute](@spName varchar(100), @arguments varchar(100)) AS
BEGIN
	DECLARE @codInstalacion INT	
	DECLARE @codCliente VARCHAR(50)

	IF (@spName = 'ESTADOPEDIDO')
	BEGIN
		print @arguments
		SET  @codInstalacion  = (SELECT dbo.jsonParamGet(@arguments, 'codInstalacion'))
		SET  @codCliente      = (SELECT dbo.jsonParamGet(@arguments, 'codCliente'))
		DECLARE @codPedido INT			= (SELECT dbo.jsonParamGet(@arguments, 'codPedido'))
		
		EXEC ws_EstadoPedido @codInstalacion, @codCliente, @codPedido
	END

	IF (@spName = 'ESTADOCLIENTE')
	BEGIN
		SET  @codInstalacion  = (SELECT dbo.jsonParamGet(@arguments, 'codInstalacion'))
		SET  @codCliente      = (SELECT dbo.jsonParamGet(@arguments, 'codCliente'))
		
		EXEC ws_EstadoCliente @codInstalacion, @codCliente
	END

	IF (@spName = 'OTRO POR VENIR')
	BEGIN
		--....
		print 'OTRO POR VENIR;'
	END


END
GO
/****** Object:  StoredProcedure [dbo].[WS_Export_Recibo_GetPayload]    Script Date: 24/10/2025 15:32:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =============================================  
-- Author:  <Author,,Name>  
-- Create date: <Create Date,,>  
-- Description: <Description,,>  
-- =============================================  
CREATE PROCEDURE [dbo].[WS_Export_Recibo_GetPayload]   
AS  
BEGIN  
 -- SET NOCOUNT ON added to prevent extra result sets from  
 -- interfering with SELECT statements.  
 SET NOCOUNT ON;  
   
 DECLARE @exit TABLE (codRecibo INT, codInstalacion INT, body NVARCHAR(MAX))  
   
 DECLARE @recNum AS INT  
 DECLARE @codInst AS INT  
  
 DECLARE recCursor CURSOR FOR   
 SELECT codRecibo,codInstalacion FROM Recibo WHERE exported = 0  
  
 OPEN recCursor  
 FETCH NEXT FROM recCursor INTO @recNum,@codInst  
  
 WHILE @@fetch_status = 0  
 BEGIN  
  INSERT INTO @exit  
  SELECT   
   @recNum,   
   @codInst,   
   (  
   SELECT   
    'GT1L' AS [_request.dataAreaId],   
    'CL COBNO' AS [_request.paymentReceipt.journalName],  
    CAST(r.codCliente AS VARCHAR) + ' - Recibo ' + CAST(r.codInstalacion AS VARCHAR)+ '-' + RIGHT('0000' + CAST(r.codRecibo AS VARCHAR),4) AS [_request.paymentReceipt.description],  
    r.codCliente AS [_request.paymentReceipt.customerId],  
    r.codVendedor AS [_request.paymentReceipt.collectorId],  
    r.codRecibo AS [_request.paymentReceipt.receiptId],  
    ROUND(CONVERT(DECIMAL(18,2), r.totalValor),2) AS [_request.paymentReceipt.amount],  
    'GTQ' AS [_request.paymentReceipt.currencyCode],  
    'GT1L' AS [_request.paymentReceipt.company],  
    (  
     SELECT   
  --    r.codCliente AS [accountNum],  
  --    (CASE 
		--WHEN(v.valor_codi = '1CHEQ' OR  v.valor_codi = '2CHEQ') 
		--THEN 'Cust'
		--ELSE 'Bank' 
	 -- END) as [accountType],
      vm.codValor AS [documentClassId],  
      rv.valor_numero AS [documentNum],  
      CONVERT(DATE, rv.valor_fecha) AS [documentDate],  
      CONVERT(DATE, rv.valor_fechaVto) AS [documentExpDate],  
      rv.valor_Banco AS [bankGroup],  
      'GTQ' AS [currencyCode],  
      ROUND(CONVERT(DECIMAL(18,2), rv.valor_importe),2) AS [amount]  
     FROM Reci_Valor rv  
     INNER JOIN Recibo r ON r.codRecibo = rv.codrecibo AND r.codInstalacion = @codInst 
     INNER JOIN Valor v ON v.valor_codi= rv.valor_codi  
	 INNER JOIN ValorMapping vm ON vm.newCode = v.valor_codi
     WHERE rv.codrecibo = @recNum AND rv.codInstalacion = @codInst  
     FOR JSON PATH  
    )  
    AS [_request.paymentReceipt.paymentMethods],  
    (  
     SELECT   
      ra.numero_compro AS [settledDocumentNum],  
      ROUND(CONVERT(DECIMAL(18,2), ra.importeImputado),2) AS [amountSettled]  
     FROM Reci_aplica ra   
     WHERE ra.codrecibo = @recNum AND ra.codInstalacion = @codInst  
     FOR JSON PATH  
    )   
    AS [_request.paymentReceipt.settledDocuments]  
   FROM Cliente c  
   INNER JOIN Recibo r ON r.codCliente = c.CodCliente  
   WHERE r.codRecibo = @recNum AND r.codInstalacion = @codInst  
   FOR JSON PATH, WITHOUT_ARRAY_WRAPPER --, ROOT ('_request')  
  )  
  FETCH NEXT FROM recCursor INTO @recNum,@codInst  
 END  
 CLOSE recCursor  
 DEALLOCATE recCursor  
  
 SELECT  * FROM @exit  
  
END  
GO
EXEC sys.sp_addextendedproperty @name=N'MS_Description', @value=N'' , @level0type=N'SCHEMA',@level0name=N'dbo', @level1type=N'TABLE',@level1name=N'Promocion', @level2type=N'COLUMN',@level2name=N'dates'
GO
