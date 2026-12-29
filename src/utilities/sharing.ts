import { WEDDING_CONFIG } from '../config/wedding';

export function getShareUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return `https://${WEDDING_CONFIG.social.proposedDomains[0]}`;
}

export function buildWhatsAppShareUrl(customUrl?: string): string {
  const url = customUrl ?? getShareUrl();
  const message = `${WEDDING_CONFIG.social.whatsappShareLead} ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export async function triggerNativeShare(
  title?: string,
  text?: string,
  url?: string
): Promise<'shared' | 'copied' | 'failed'> {
  const shareUrl = url ?? getShareUrl();
  const shareTitle = title ?? WEDDING_CONFIG.social.ogTitle;
  const shareText = text ?? WEDDING_CONFIG.social.whatsappShareLead;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  return copyInvitationLink(shareUrl);
}

export async function copyInvitationLink(
  url?: string
): Promise<'copied' | 'failed'> {
  const target = url ?? getShareUrl();
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(target);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
  return 'failed';
}
