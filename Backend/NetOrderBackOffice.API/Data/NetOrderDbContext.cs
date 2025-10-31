using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Data
{
    public class NetOrderDbContext : DbContext
    {
        public NetOrderDbContext(DbContextOptions<NetOrderDbContext> options) : base(options)
        {
        }

        public DbSet<Cliente> Clientes { get; set; }
        public DbSet<Vendedor> Vendedores { get; set; }
        public DbSet<ClienteDireccion> ClienteDirecciones { get; set; }
        public DbSet<ClienteVendedor> ClienteVendedores { get; set; }
        public DbSet<Documento> Documentos { get; set; }
        public DbSet<Producto> Productos { get; set; }
        public DbSet<Laboratorio> Laboratorios { get; set; }

        // Operaciones
        public DbSet<Pedido> Pedidos { get; set; }
        public DbSet<PedidoDetalle> PedidoDetalles { get; set; }
        public DbSet<Devolucion> Devoluciones { get; set; }
        public DbSet<DevolucionDetalle> DevolucionDetalles { get; set; }
        public DbSet<Visita> Visitas { get; set; }
        public DbSet<NotificacionCobranza> Cobranzas { get; set; }
        public DbSet<Rendicion> Rendiciones { get; set; }
        public DbSet<RendicionValor> RendicionValores { get; set; }
        public DbSet<RendicionRecibo> RendicionRecibos { get; set; }
        public DbSet<Recibo> Recibos { get; set; }

        // Administración
        public DbSet<Banco> Bancos { get; set; }
        public DbSet<Canal> Canales { get; set; }
        public DbSet<DevoMotivo> DevoMotivos { get; set; }
        public DbSet<UsuarioOnline> UsuariosOnline { get; set; }

        // Políticas Comerciales
        public DbSet<PolComPrecios> PolComPrecios { get; set; }
        public DbSet<PolComBonifica> PolComBonifica { get; set; }
        public DbSet<PolComDescuento> PolComDescuento { get; set; }

        // Tareas
        public DbSet<Tarea> Tareas { get; set; }

        // Promociones
        public DbSet<Promocion> Promociones { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configurar Cliente
            modelBuilder.Entity<Cliente>(entity =>
            {
                entity.HasKey(e => e.CodCliente);
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");

                entity.HasOne(e => e.Vendedor)
                    .WithMany(v => v.Clientes)
                    .HasForeignKey(e => e.CodVendedor)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasMany(e => e.Direcciones)
                    .WithOne(d => d.Cliente)
                    .HasForeignKey(d => d.CodCliente)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configurar Vendedor
            modelBuilder.Entity<Vendedor>(entity =>
            {
                entity.HasKey(e => e.CodVendedor);
                entity.Property(e => e.Status).HasDefaultValue(false);
            });

            // Configurar ClienteDireccion
            modelBuilder.Entity<ClienteDireccion>(entity =>
            {
                entity.HasKey(e => new { e.CodCliente, e.CodDireccion });
                entity.Property(e => e.Status).HasDefaultValue(false);
            });

            // Configurar ClienteVendedor
            modelBuilder.Entity<ClienteVendedor>(entity =>
            {
                entity.HasKey(e => new { e.CodCliente, e.CodVendedor });
                entity.Property(e => e.Status).HasDefaultValue(false);
            });

            // Configurar Documento
            modelBuilder.Entity<Documento>(entity =>
            {
                entity.HasKey(e => new { e.Cliente, e.ComproTipo, e.NumeroCompro });
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.ValorIVA).HasDefaultValue(-1.0);
            });

            // Configurar Producto
            modelBuilder.Entity<Producto>(entity =>
            {
                entity.HasKey(e => e.CodProducto);
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");

                entity.HasOne(e => e.Laboratorio)
                    .WithMany(l => l.Productos)
                    .HasForeignKey(e => e.CodLaboratorio)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configurar Laboratorio
            modelBuilder.Entity<Laboratorio>(entity =>
            {
                entity.HasKey(e => e.CodLaboratorio);
                entity.Property(e => e.Status).HasDefaultValue(false);
            });

            // Configurar Pedido
            modelBuilder.Entity<Pedido>(entity =>
            {
                entity.HasKey(e => new { e.UserID, e.CodPedido });
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Exported).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");
            });

            // Configurar PedidoDetalle
            modelBuilder.Entity<PedidoDetalle>(entity =>
            {
                entity.HasKey(e => new { e.UserID, e.CodPedido, e.CodProducto });
                entity.Property(e => e.Status).HasDefaultValue(false);
            });

            // Configurar Devolucion
            modelBuilder.Entity<Devolucion>(entity =>
            {
                entity.HasKey(e => new { e.CodDevolucion, e.CodInstalacion });
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Exported).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");
            });

            // Configurar DevolucionDetalle
            modelBuilder.Entity<DevolucionDetalle>(entity =>
            {
                entity.HasKey(e => new { e.CodDevolucion, e.CodInstalacion, e.CodProducto, e.CodMotivo, e.Lote });
                entity.Property(e => e.Status).HasDefaultValue(false);
            });

            // Configurar Visita
            modelBuilder.Entity<Visita>(entity =>
            {
                entity.HasKey(e => new { e.CodInstalacion, e.CodCliente, e.FechaHora });
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");
            });

            // Configurar NotificacionCobranza
            modelBuilder.Entity<NotificacionCobranza>(entity =>
            {
                entity.HasKey(e => new { e.CodInstalacion, e.CodCliente, e.FechaHora });
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");
            });

            // Configurar Rendicion
            modelBuilder.Entity<Rendicion>(entity =>
            {
                entity.HasKey(e => e.CodRendicion);
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Exported).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");

                entity.HasOne(e => e.Vendedor)
                    .WithMany()
                    .HasForeignKey(e => e.CodVendedor)
                    .HasPrincipalKey(v => v.CodVendedor)
                    .OnDelete(DeleteBehavior.Restrict);

                // Ignore navigation properties - will load manually when needed
                entity.Ignore(e => e.Valores);
                entity.Ignore(e => e.Recibos);
            });

            // Configurar RendicionValor con clave compuesta
            modelBuilder.Entity<RendicionValor>(entity =>
            {
                entity.HasKey(e => new { e.CodInstalacion, e.CodRendicion, e.CodDetalle, e.CodRecibo });
            });

            // Configurar RendicionRecibo con clave compuesta
            modelBuilder.Entity<RendicionRecibo>(entity =>
            {
                entity.HasKey(e => new { e.CodInstalacion, e.CodRecibo, e.CodRendicion });
            });

            // Configurar Recibo
            modelBuilder.Entity<Recibo>(entity =>
            {
                entity.HasKey(e => new { e.CodInstalacion, e.CodRecibo });
            });

            // Configurar Políticas Comerciales
            modelBuilder.Entity<PolComPrecios>(entity =>
            {
                entity.HasKey(e => e.RecordID);
            });

            modelBuilder.Entity<PolComBonifica>(entity =>
            {
                entity.HasKey(e => e.RecordID);
            });

            modelBuilder.Entity<PolComDescuento>(entity =>
            {
                entity.HasKey(e => e.RecordID);
            });

            // Configurar Tarea
            modelBuilder.Entity<Tarea>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Status).HasDefaultValue(false);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");
                entity.Property(e => e.FechaCreacion).HasDefaultValueSql("GETDATE()");

                entity.HasOne(e => e.Cliente)
                    .WithMany()
                    .HasForeignKey(e => e.CodCliente)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Vendedor)
                    .WithMany()
                    .HasForeignKey(e => e.CodVendedor)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configurar Promocion
            modelBuilder.Entity<Promocion>(entity =>
            {
                entity.HasKey(e => e.CodPromocion);
                entity.Property(e => e.Dates).HasDefaultValueSql("GETDATE()");

                entity.HasOne(e => e.Producto)
                    .WithMany()
                    .HasForeignKey(e => e.CodProducto)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
