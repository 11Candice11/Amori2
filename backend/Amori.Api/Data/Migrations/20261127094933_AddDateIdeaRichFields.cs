using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Amori.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddDateIdeaRichFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "atmosphere",
                table: "date_ideas",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "budget_tier",
                table: "date_ideas",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "connection_circle",
                table: "date_ideas",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "duration_bucket",
                table: "date_ideas",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "is_surprise_mode",
                table: "date_ideas",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "sync_to_bucket_list",
                table: "date_ideas",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "time_of_day",
                table: "date_ideas",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "travel_distance",
                table: "date_ideas",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "vibe_category",
                table: "date_ideas",
                type: "integer",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "atmosphere",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "budget_tier",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "connection_circle",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "duration_bucket",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "is_surprise_mode",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "sync_to_bucket_list",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "time_of_day",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "travel_distance",
                table: "date_ideas");

            migrationBuilder.DropColumn(
                name: "vibe_category",
                table: "date_ideas");
        }
    }
}
