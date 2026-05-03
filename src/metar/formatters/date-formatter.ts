export class DateFormatter {
  static formatIssued(reportTime: string): string {
    const date = new Date(reportTime);

    const datePart = date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    });

    const zulu = date.toISOString().slice(11, 16) + 'Z';

    const local = date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);

    const ago =
      diffMin < 1
        ? 'just now'
        : diffMin < 60
          ? `${diffMin} min ago`
          : `${Math.floor(diffMin / 60)}h ago`;

    return `${datePart} ${zulu} (${local}) • ${ago}`;
  }
}
