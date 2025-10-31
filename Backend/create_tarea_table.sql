-- Crear tabla Tarea en la base de datos
USE [NetOrderGuatemalaLeteragoAxa]
GO

-- Verificar si la tabla ya existe y eliminarla
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tarea]') AND type in (N'U'))
DROP TABLE [dbo].[Tarea]
GO

-- Crear tabla Tarea
CREATE TABLE [dbo].[Tarea](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [Titulo] [nvarchar](200) NOT NULL,
    [Descripcion] [nvarchar](1000) NULL,
    [Estado] [nvarchar](50) NOT NULL,
    [Prioridad] [nvarchar](50) NOT NULL,
    [Tipo] [nvarchar](50) NULL,
    [CodCliente] [varchar](10) NULL,
    [CodVendedor] [varchar](10) NULL,
    [AsignadoA] [nvarchar](50) NULL,
    [FechaCreacion] [datetime] NOT NULL DEFAULT GETDATE(),
    [FechaVencimiento] [datetime] NULL,
    [FechaCompletada] [datetime] NULL,
    [CreadoPor] [nvarchar](50) NULL,
    [Notas] [nvarchar](2000) NULL,
    [status] [bit] NOT NULL DEFAULT 0,
    [dates] [datetime] NOT NULL DEFAULT GETDATE(),
    [stamp] [timestamp] NOT NULL,
    CONSTRAINT [PK_Tarea] PRIMARY KEY CLUSTERED ([Id] ASC)
        WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]
GO

-- Agregar claves foráneas
ALTER TABLE [dbo].[Tarea]  WITH CHECK ADD  CONSTRAINT [FK_Tarea_Cliente] FOREIGN KEY([CodCliente])
REFERENCES [dbo].[Cliente] ([codCliente])
GO

ALTER TABLE [dbo].[Tarea] CHECK CONSTRAINT [FK_Tarea_Cliente]
GO

ALTER TABLE [dbo].[Tarea]  WITH CHECK ADD  CONSTRAINT [FK_Tarea_Vendedor] FOREIGN KEY([CodVendedor])
REFERENCES [dbo].[Vendedor] ([codVendedor])
GO

ALTER TABLE [dbo].[Tarea] CHECK CONSTRAINT [FK_Tarea_Vendedor]
GO

-- Crear índices
CREATE NONCLUSTERED INDEX [IX_Tarea_Estado] ON [dbo].[Tarea]
(
    [Estado] ASC
) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_Tarea_Prioridad] ON [dbo].[Tarea]
(
    [Prioridad] ASC
) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_Tarea_CodCliente] ON [dbo].[Tarea]
(
    [CodCliente] ASC
) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_Tarea_CodVendedor] ON [dbo].[Tarea]
(
    [CodVendedor] ASC
) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_Tarea_FechaVencimiento] ON [dbo].[Tarea]
(
    [FechaVencimiento] ASC
) ON [PRIMARY]
GO

PRINT 'Tabla Tarea creada exitosamente'
GO
