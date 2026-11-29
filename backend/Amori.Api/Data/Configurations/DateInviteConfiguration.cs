using Amori.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Amori.Api.Data.Configurations;

public sealed class DateInviteConfiguration : IEntityTypeConfiguration<DateInvite>
{
    public void Configure(EntityTypeBuilder<DateInvite> builder)
    {
        builder.ToTable("date_invites");

        builder.HasKey(d => d.Id);
        builder.Property(d => d.Id).HasColumnName("id");
        builder.Property(d => d.RelationshipId).HasColumnName("relationship_id").IsRequired();
        builder.Property(d => d.DateIdeaId).HasColumnName("date_idea_id").IsRequired();
        builder.Property(d => d.SentByUserId).HasColumnName("sent_by_user_id").IsRequired();
        builder.Property(d => d.RecipientUserId).HasColumnName("recipient_user_id").IsRequired();
        builder.Property(d => d.ScheduledAt).HasColumnName("scheduled_at").IsRequired();
        builder.Property(d => d.Status).HasColumnName("status").IsRequired();
        builder.Property(d => d.SecretNote).HasColumnName("secret_note").HasMaxLength(2000);
        builder.Property(d => d.PlaylistUrl).HasColumnName("playlist_url").HasMaxLength(2048);
        builder.Property(d => d.StartNotificationSent).HasColumnName("start_notification_sent").IsRequired();
        builder.Property(d => d.SuggestedAt).HasColumnName("suggested_at");
        builder.Property(d => d.RescheduleMessage).HasColumnName("reschedule_message").HasMaxLength(500);
        builder.Property(d => d.CalendarEventId).HasColumnName("calendar_event_id");
        builder.Property(d => d.CreatedAt).HasColumnName("created_at").IsRequired();
        builder.Property(d => d.UpdatedAt).HasColumnName("updated_at");

        builder.HasIndex(d => d.RelationshipId).HasDatabaseName("IX_date_invites_relationship_id");
        builder.HasIndex(d => new { d.Status, d.ScheduledAt, d.StartNotificationSent })
            .HasDatabaseName("IX_date_invites_monitor")
            .HasFilter("status = 2"); // Accepted only — the monitor only fires for accepted invites

        builder.HasOne(d => d.Relationship)
            .WithMany()
            .HasForeignKey(d => d.RelationshipId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(d => d.DateIdea)
            .WithMany()
            .HasForeignKey(d => d.DateIdeaId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(d => d.SentBy)
            .WithMany()
            .HasForeignKey(d => d.SentByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(d => d.Recipient)
            .WithMany()
            .HasForeignKey(d => d.RecipientUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
