using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Grannbo.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("Npgsql:PostgresExtension:btree_gist", ",,");

            migrationBuilder.CreateTable(
                name: "Apartments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AssociationId = table.Column<Guid>(type: "uuid", nullable: false),
                    Number = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Apartments", x => x.Id);
                    table.UniqueConstraint("AK_Apartments_Id_AssociationId", x => new { x.Id, x.AssociationId });
                    table.CheckConstraint("CK_Apartments_Number_Length", "char_length(\"Number\") <= 200");
                });

            migrationBuilder.CreateTable(
                name: "Associations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    IsDemo = table.Column<bool>(type: "boolean", nullable: false),
                    OrganizationNumber = table.Column<string>(type: "character varying(11)", maxLength: 11, nullable: true),
                    CreatedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    RegisteredByUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    VerifiedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Associations", x => x.Id);
                    table.CheckConstraint("CK_Associations_Demo", "NOT \"IsDemo\" OR \"OrganizationNumber\" IS NULL");
                    table.CheckConstraint("CK_Associations_Name_Length", "char_length(\"Name\") <= 2000");
                });

            migrationBuilder.CreateTable(
                name: "Resources",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AssociationId = table.Column<Guid>(type: "uuid", nullable: false),
                    Type = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    Capacity = table.Column<int>(type: "integer", nullable: false),
                    OpeningHours = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resources", x => x.Id);
                    table.UniqueConstraint("AK_Resources_Id_AssociationId", x => new { x.Id, x.AssociationId });
                    table.CheckConstraint("CK_Resources_Capacity", "\"Capacity\" >= 1");
                    table.CheckConstraint("CK_Resources_Description_Length", "char_length(\"Description\") <= 20000");
                    table.CheckConstraint("CK_Resources_Name_Length", "char_length(\"Name\") <= 1000");
                    table.CheckConstraint("CK_Resources_OpeningHours_Length", "char_length(\"OpeningHours\") <= 2000");
                    table.CheckConstraint("CK_Resources_Type", "\"Type\" IN ('Laundry', 'Sauna', 'PartyRoom')");
                    table.ForeignKey(
                        name: "FK_Resources_Associations_AssociationId",
                        column: x => x.AssociationId,
                        principalTable: "Associations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Subscriptions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AssociationId = table.Column<Guid>(type: "uuid", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    PlanCode = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    StartedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    TrialEndsAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    CurrentPeriodEndsAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    CancelledAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Subscriptions", x => x.Id);
                    table.CheckConstraint("CK_Subscriptions_Status", "\"Status\" IN ('Trial', 'Active', 'PastDue', 'Cancelled', 'Expired')");
                    table.ForeignKey(
                        name: "FK_Subscriptions_Associations_AssociationId",
                        column: x => x.AssociationId,
                        principalTable: "Associations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AssociationId = table.Column<Guid>(type: "uuid", nullable: false),
                    ApartmentId = table.Column<Guid>(type: "uuid", nullable: false),
                    DisplayName = table.Column<string>(type: "text", nullable: false),
                    Role = table.Column<string>(type: "text", nullable: false),
                    InvitedByUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    GuestFrom = table.Column<DateOnly>(type: "date", nullable: true),
                    GuestTo = table.Column<DateOnly>(type: "date", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                    table.UniqueConstraint("AK_Users_Id_AssociationId", x => new { x.Id, x.AssociationId });
                    table.CheckConstraint("CK_Users_DisplayName_Length", "char_length(\"DisplayName\") <= 1000");
                    table.CheckConstraint("CK_Users_Guest", "(\"Role\" = 'Guest') = (\"GuestFrom\" IS NOT NULL AND \"GuestTo\" IS NOT NULL AND \"InvitedByUserId\" IS NOT NULL) AND (\"GuestFrom\" IS NULL OR \"GuestFrom\" <= \"GuestTo\")");
                    table.CheckConstraint("CK_Users_Role", "\"Role\" IN ('Resident', 'Board', 'Guest')");
                    table.ForeignKey(
                        name: "FK_Users_Apartments_ApartmentId_AssociationId",
                        columns: x => new { x.ApartmentId, x.AssociationId },
                        principalTable: "Apartments",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Users_Associations_AssociationId",
                        column: x => x.AssociationId,
                        principalTable: "Associations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Users_Users_InvitedByUserId_AssociationId",
                        columns: x => new { x.InvitedByUserId, x.AssociationId },
                        principalTable: "Users",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "ResourceImages",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ResourceId = table.Column<Guid>(type: "uuid", nullable: false),
                    Url = table.Column<string>(type: "text", nullable: false),
                    AltText = table.Column<string>(type: "text", nullable: false),
                    Width = table.Column<int>(type: "integer", nullable: false),
                    Height = table.Column<int>(type: "integer", nullable: false),
                    ContentType = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Position = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ResourceImages", x => x.Id);
                    table.CheckConstraint("CK_ResourceImages_AltText_Length", "char_length(\"AltText\") <= 3000");
                    table.CheckConstraint("CK_ResourceImages_Size", "\"Width\" >= 1 AND \"Height\" >= 1");
                    table.CheckConstraint("CK_ResourceImages_Url_Length", "char_length(\"Url\") <= 20480");
                    table.ForeignKey(
                        name: "FK_ResourceImages_Resources_ResourceId",
                        column: x => x.ResourceId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ResourceRules",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ResourceId = table.Column<Guid>(type: "uuid", nullable: false),
                    RuleType = table.Column<string>(type: "text", nullable: false),
                    Parameters = table.Column<string>(type: "jsonb", nullable: false),
                    Position = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ResourceRules", x => x.Id);
                    table.CheckConstraint("CK_ResourceRules_Parameters", "jsonb_typeof(\"Parameters\") = 'object'");
                    table.CheckConstraint("CK_ResourceRules_RuleType_Length", "char_length(\"RuleType\") <= 500");
                    table.ForeignKey(
                        name: "FK_ResourceRules_Resources_ResourceId",
                        column: x => x.ResourceId,
                        principalTable: "Resources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Bookings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AssociationId = table.Column<Guid>(type: "uuid", nullable: false),
                    ResourceId = table.Column<Guid>(type: "uuid", nullable: false),
                    ApartmentId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedByUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    StartUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    EndUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    CreatedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CancelledAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Bookings", x => x.Id);
                    table.CheckConstraint("CK_Bookings_Period", "\"EndUtc\" > \"StartUtc\"");
                    table.CheckConstraint("CK_Bookings_Status", "\"Status\" IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected')");
                    table.ForeignKey(
                        name: "FK_Bookings_Apartments_ApartmentId_AssociationId",
                        columns: x => new { x.ApartmentId, x.AssociationId },
                        principalTable: "Apartments",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Bookings_Associations_AssociationId",
                        column: x => x.AssociationId,
                        principalTable: "Associations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Bookings_Resources_ResourceId_AssociationId",
                        columns: x => new { x.ResourceId, x.AssociationId },
                        principalTable: "Resources",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Bookings_Users_CreatedByUserId_AssociationId",
                        columns: x => new { x.CreatedByUserId, x.AssociationId },
                        principalTable: "Users",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Invitations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AssociationId = table.Column<Guid>(type: "uuid", nullable: false),
                    ApartmentId = table.Column<Guid>(type: "uuid", nullable: false),
                    Role = table.Column<string>(type: "text", nullable: false),
                    CodeHash = table.Column<byte[]>(type: "bytea", nullable: false),
                    CreatedByUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ExpiresAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    UsedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    UsedByUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    RevokedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    GuestFrom = table.Column<DateOnly>(type: "date", nullable: true),
                    GuestTo = table.Column<DateOnly>(type: "date", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Invitations", x => x.Id);
                    table.CheckConstraint("CK_Invitations_CodeHash", "octet_length(\"CodeHash\") = 32");
                    table.CheckConstraint("CK_Invitations_Guest", "(\"Role\" = 'Guest') = (\"GuestFrom\" IS NOT NULL AND \"GuestTo\" IS NOT NULL) AND (\"GuestFrom\" IS NULL OR \"GuestFrom\" <= \"GuestTo\")");
                    table.CheckConstraint("CK_Invitations_Role", "\"Role\" IN ('Resident', 'Board', 'Guest')");
                    table.ForeignKey(
                        name: "FK_Invitations_Apartments_ApartmentId_AssociationId",
                        columns: x => new { x.ApartmentId, x.AssociationId },
                        principalTable: "Apartments",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Invitations_Associations_AssociationId",
                        column: x => x.AssociationId,
                        principalTable: "Associations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Invitations_Users_CreatedByUserId_AssociationId",
                        columns: x => new { x.CreatedByUserId, x.AssociationId },
                        principalTable: "Users",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Invitations_Users_UsedByUserId_AssociationId",
                        columns: x => new { x.UsedByUserId, x.AssociationId },
                        principalTable: "Users",
                        principalColumns: new[] { "Id", "AssociationId" },
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Apartments_AssociationId_Number",
                table: "Apartments",
                columns: new[] { "AssociationId", "Number" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Associations_OrganizationNumber",
                table: "Associations",
                column: "OrganizationNumber",
                unique: true,
                filter: "\"OrganizationNumber\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Associations_RegisteredByUserId_Id",
                table: "Associations",
                columns: new[] { "RegisteredByUserId", "Id" });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_ApartmentId_AssociationId",
                table: "Bookings",
                columns: new[] { "ApartmentId", "AssociationId" });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_AssociationId_ApartmentId_StartUtc",
                table: "Bookings",
                columns: new[] { "AssociationId", "ApartmentId", "StartUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_CreatedByUserId_AssociationId",
                table: "Bookings",
                columns: new[] { "CreatedByUserId", "AssociationId" });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_ResourceId_AssociationId",
                table: "Bookings",
                columns: new[] { "ResourceId", "AssociationId" });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_ResourceId_StartUtc_Active",
                table: "Bookings",
                columns: new[] { "ResourceId", "StartUtc" },
                unique: true,
                filter: "\"Status\" IN ('Pending', 'Confirmed', 'Completed')");

            migrationBuilder.CreateIndex(
                name: "IX_Invitations_ApartmentId_AssociationId",
                table: "Invitations",
                columns: new[] { "ApartmentId", "AssociationId" });

            migrationBuilder.CreateIndex(
                name: "IX_Invitations_AssociationId",
                table: "Invitations",
                column: "AssociationId");

            migrationBuilder.CreateIndex(
                name: "IX_Invitations_CodeHash",
                table: "Invitations",
                column: "CodeHash",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Invitations_CreatedByUserId_AssociationId",
                table: "Invitations",
                columns: new[] { "CreatedByUserId", "AssociationId" });

            migrationBuilder.CreateIndex(
                name: "IX_Invitations_UsedByUserId_AssociationId",
                table: "Invitations",
                columns: new[] { "UsedByUserId", "AssociationId" });

            migrationBuilder.CreateIndex(
                name: "IX_ResourceImages_ResourceId_Position",
                table: "ResourceImages",
                columns: new[] { "ResourceId", "Position" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ResourceRules_ResourceId_Position",
                table: "ResourceRules",
                columns: new[] { "ResourceId", "Position" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Resources_AssociationId",
                table: "Resources",
                column: "AssociationId");

            migrationBuilder.CreateIndex(
                name: "IX_Subscriptions_AssociationId",
                table: "Subscriptions",
                column: "AssociationId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_ApartmentId_AssociationId",
                table: "Users",
                columns: new[] { "ApartmentId", "AssociationId" });

            migrationBuilder.CreateIndex(
                name: "IX_Users_AssociationId",
                table: "Users",
                column: "AssociationId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_InvitedByUserId_AssociationId",
                table: "Users",
                columns: new[] { "InvitedByUserId", "AssociationId" });

            migrationBuilder.AddForeignKey(
                name: "FK_Apartments_Associations_AssociationId",
                table: "Apartments",
                column: "AssociationId",
                principalTable: "Associations",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Associations_Users_RegisteredByUserId_Id",
                table: "Associations",
                columns: new[] { "RegisteredByUserId", "Id" },
                principalTable: "Users",
                principalColumns: new[] { "Id", "AssociationId" },
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.Sql("""ALTER TABLE "Bookings" ADD CONSTRAINT "EX_Bookings_ResourceId_Period_Active" EXCLUDE USING gist ("ResourceId" WITH =, tstzrange("StartUtc", "EndUtc", '[)') WITH &&) WHERE ("Status" IN ('Pending', 'Confirmed', 'Completed'));""");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""ALTER TABLE "Bookings" DROP CONSTRAINT "EX_Bookings_ResourceId_Period_Active";""");

            migrationBuilder.DropForeignKey(
                name: "FK_Apartments_Associations_AssociationId",
                table: "Apartments");

            migrationBuilder.DropForeignKey(
                name: "FK_Users_Associations_AssociationId",
                table: "Users");

            migrationBuilder.DropTable(
                name: "Bookings");

            migrationBuilder.DropTable(
                name: "Invitations");

            migrationBuilder.DropTable(
                name: "ResourceImages");

            migrationBuilder.DropTable(
                name: "ResourceRules");

            migrationBuilder.DropTable(
                name: "Subscriptions");

            migrationBuilder.DropTable(
                name: "Resources");

            migrationBuilder.DropTable(
                name: "Associations");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Apartments");
        }
    }
}
