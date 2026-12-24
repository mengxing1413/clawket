import { Linking, Platform } from 'react-native';
import { BorderWidth, FontSize, FontWeight, Radius, Space } from '../../theme/tokens';
import type { useAppTheme } from '../../theme';

type ThemeColors = ReturnType<typeof useAppTheme>['theme']['colors'];

export function createChatMarkdownStyle(
  colors: ThemeColors,
  fontSize: number = FontSize.secondary,
) {
  const lineHeight = Math.round(fontSize * 1.47);
  return {
    paragraph: {
      fontSize,
      color: colors.ink,
      lineHeight,
      marginTop: 0,
      marginBottom: 6,
    },
    h1: {
      fontSize: fontSize + 5,
      fontWeight: FontWeight.semibold,
      color: colors.ink,
      marginBottom: 6,
    },
    h2: {
      fontSize: fontSize + 3,
      fontWeight: FontWeight.semibold,
      color: colors.ink,
      marginBottom: 6,
    },
    h3: {
      fontSize: fontSize + 1,
      fontWeight: FontWeight.semibold,
      color: colors.ink,
      marginBottom: Space.xs,
    },
    list: {
      fontSize,
      color: colors.ink,
      lineHeight,
      marginBottom: 6,
      // Native Android reserves only "99." by default; longer list markers
      // otherwise draw outside the text view and lose their leading digit.
      // "100." needs about 2em in Roboto, SamsungOne and SF; bullets ignore this
      // width (patch-enriched-markdown-list-indent) and indent text ~28dp.
      markerMinWidth: Math.ceil(fontSize * 2.1),
    },
    blockquote: {
      fontSize,
      color: colors.inkSecondary,
      lineHeight,
      backgroundColor: colors.surface,
      borderColor: colors.line,
      borderWidth: BorderWidth.strong,
      marginBottom: 6,
    },
    code: {
      color: colors.accent,
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    codeBlock: {
      fontSize: FontSize.caption,
      color: colors.ink,
      lineHeight: 20,
      backgroundColor: colors.surfaceFloating,
      borderColor: colors.line,
      borderRadius: Radius.card,
      padding: Space.md,
      marginBottom: 6,
    },
    link: {
      color: colors.accent,
      underline: true,
    },
    table: {
      fontSize: FontSize.caption,
      borderColor: colors.line,
      borderRadius: Radius.card,
      headerBackgroundColor: colors.surface,
    },
  };
}

export function getChatMarkdownFlavor(): 'github' | undefined {
  // Fork: enable GitHub-flavored Markdown (GFM tables, task lists) on Android too.
  return Platform.OS === 'ios' || Platform.OS === 'android' ? 'github' : undefined;
}

/**
 * Android measures a bubble's Markdown at the full bubble width, then shrinks
 * the view to its widest line and breaks the text again at that width. The
 * paragraph-optimising breakers can choose a layout one line longer there,
 * which the measured height clips; greedy breaks do not change on that shrink.
 */
export const CHAT_MARKDOWN_BREAK_STRATEGY = 'simple' as const;

export function openChatMarkdownLink({ url }: { url: string }): void {
  Linking.openURL(url);
}

// Detects a GFM table (header row followed by a delimiter row) so callers can
// adapt touch handling around bubbles that contain a table.
export function containsMarkdownTable(markdown: string): boolean {
  const lines = markdown.split('\n');
  for (let i = 0; i + 1 < lines.length; i += 1) {
    const header = lines[i];
    const separator = lines[i + 1];
    if (!header.includes('|')) continue;
    if (!separator.includes('-') || !separator.includes('|')) continue;
    if (/^[\s|:-]+$/.test(separator)) return true;
  }
  return false;
}
