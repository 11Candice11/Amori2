using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Amori.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddDateInviteAndTravelHome : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "date_invites",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    relationship_id = table.Column<Guid>(type: "uuid", nullable: false),
                    date_idea_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sent_by_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    recipient_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    scheduled_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    secret_note = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    playlist_url = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                    start_notification_sent = table.Column<bool>(type: "boolean", nullable: false),
                    suggested_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    reschedule_message = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    calendar_event_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_date_invites", x => x.id);
                    table.ForeignKey(
                        name: "FK_date_invites_date_ideas_date_idea_id",
                        column: x => x.date_idea_id,
                        principalTable: "date_ideas",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_date_invites_relationships_relationship_id",
                        column: x => x.relationship_id,
                        principalTable: "relationships",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_date_invites_users_recipient_user_id",
                        column: x => x.recipient_user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_date_invites_users_sent_by_user_id",
                        column: x => x.sent_by_user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_date_invites_date_idea_id",
                table: "date_invites",
                column: "date_idea_id");

            migrationBuilder.CreateIndex(
                name: "IX_date_invites_monitor",
                table: "date_invites",
                columns: new[] { "status", "scheduled_at", "start_notification_sent" },
                filter: "status = 2");

            migrationBuilder.CreateIndex(
                name: "IX_date_invites_recipient_user_id",
                table: "date_invites",
                column: "recipient_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_date_invites_relationship_id",
                table: "date_invites",
                column: "relationship_id");

            migrationBuilder.CreateIndex(
                name: "IX_date_invites_sent_by_user_id",
                table: "date_invites",
                column: "sent_by_user_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "date_invites");
        }
    }
}
