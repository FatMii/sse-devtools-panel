/**
 * Curated release pulse for the marketing site.
 * Keep in sync with root CHANGELOG.md / GitHub Releases when shipping.
 */
export type ReleasePulseItem = {
  version: string;
  date: string; // YYYY-MM-DD
  title: { zh: string; en: string };
  blurb: { zh: string; en: string };
  /** Numbered introduction lines, one capability each. */
  points: { zh: string; en: string }[];
};

function releaseCopy(zh: string[], en: string[]) {
  return {
    blurb: { zh: zh.join(""), en: en.join(" ") },
    points: zh.map((line, index) => ({ zh: line, en: en[index]! })),
  };
}

export const releasePulse: {
  items: ReleasePulseItem[];
} = {
  items: [
    {
      version: "1.5.1",
      date: "2026-12-09",
      title: {
        zh: "JSON 树支持全部展开",
        en: "The JSON tree can expand all",
      },
      ...releaseCopy(
        [
          "JSON 树支持全部展开，也可折叠回默认的两层（对象和数组）。超长字符串仍使用「展开」查看。",
          "优化长字段展示：长值在键旁换行，续行与值起始位置对齐，避免把整棵 JSON 树横向撑宽。",
        ],
        [
          "The JSON tree can expand all, or fold back to the default two levels (objects and arrays). Very long strings still use Show more.",
          "Long values wrap beside the key, and the next line lines up with the start of the value, so the JSON tree does not grow sideways.",
        ],
      ),
    },
    {
      version: "1.5.0",
      date: "2026-11-30",
      title: {
        zh: "支持单条流 HAR 格式导出",
        en: "Export one stream as HAR",
      },
      ...releaseCopy(
        [
          "支持捕获 iframe 内的 SSE 流。可在本地 Demo 点击 Fetch SSE in iframe 体验。",
          "选中的单条流支持导出为 HAR 1.2 格式。",
          "导入时完整保留原始事件与时间戳。",
          "「更多 > 粘贴原文」支持将 SSE、NDJSON 或 Connect+JSON 还原为一条流。",
        ],
        [
          "SSE streams inside an iframe are captured. Try Fetch SSE in iframe in the local demo.",
          "The selected stream can be exported as HAR 1.2.",
          "Import keeps the original events and their timestamps.",
          "More > Paste raw can turn SSE, NDJSON, or Connect+JSON back into one stream.",
        ],
      ),
    },
    {
      version: "1.4.0",
      date: "2026-11-05",
      title: {
        zh: "支持手动指定协议与调节卡顿阈值",
        en: "Set the protocol and the stall threshold yourself",
      },
      ...releaseCopy(
        [
          "对话页支持手动指定协议，修改后该条流将立即按新协议重新解析。",
          "时序页工具栏支持调节卡顿阈值（默认 400ms）。事件间隔超过该值判定为一次停顿，异常扫描同步生效。",
          "存在异常的流会在侧栏时间下方显示「N 处异常」。点击可筛选出该流的异常列表，点击单行可跳转至对应事件。",
          "新增快捷键：? 查看快捷键全表；P 暂停/恢复刷新；1-5 依次切换至事件、请求、对话、时序、原始流。",
        ],
        [
          "On Conversation you can set the protocol, and that stream is re-parsed with it immediately.",
          "The Timing toolbar can change the stall threshold (400 ms by default). A gap longer than that counts as a pause, and the anomaly scan uses the same value.",
          "A stream with problems shows “N anomalies” under its time in the sidebar. Opening it lists that stream’s anomalies, and a row jumps to the event.",
          "Shortcuts: ? opens the full list, P pauses or resumes refresh, and 1-5 switches to Events, Request, Conversation, Timing, and Raw.",
        ],
      ),
    },
    {
      version: "1.3.0",
      date: "2026-10-12",
      title: {
        zh: "时序面板重做",
        en: "Timing panel redesign",
      },
      ...releaseCopy(
        [
          "Timeline 正式更名为 Timing，中文标签同步更新为「时序」。",
          "时序图新增到达密度与等待时间展示，并支持缩放操作。",
          "通过色带标识事件阶段，通过浮标标识卡顿位置。",
          "支持按事件类型分行聚合查看。",
        ],
        [
          "Timeline is now officially Timing, and the Chinese label is updated to 「时序」.",
          "The timing chart shows arrival density and wait time, and supports zoom.",
          "Color bands mark phases, and pins mark stalls.",
          "Rows can be grouped by event type.",
        ],
      ),
    },
    {
      version: "1.2.6",
      date: "2026-09-29",
      title: {
        zh: "新手引导",
        en: "Onboarding tour",
      },
      ...releaseCopy(
        [
          "首次打开面板时，自动展示主要界面功能引导。",
          "后续可通过「更多 > 新手引导」重新回顾。",
          "在无活跃推流页面时，支持加载内置样例流进行体验。",
        ],
        [
          "The first time the panel opens, it walks through the main interface.",
          "You can replay it later from More > the onboarding tour.",
          "When no page is streaming, you can load a built-in sample stream.",
        ],
      ),
    },
    {
      version: "1.2.5",
      date: "2026-09-17",
      title: {
        zh: "流列表展示起止时间",
        en: "The stream list shows start and end times",
      },
      ...releaseCopy(
        ["侧边栏列表新增展示各条流的开始与结束时间。"],
        ["The sidebar list shows each stream’s start time and end time."],
      ),
    },
    {
      version: "1.2.4",
      date: "2026-09-10",
      title: {
        zh: "请求体支持折叠",
        en: "Request bodies can be folded",
      },
      ...releaseCopy(
        [
          "Request 面板中的长内容默认折叠，支持按需展开或一键复制。",
          "请求体捕获上限提升至约 8MB，满足绝大多数内容完整留存。",
        ],
        [
          "Long content in the Request panel stays folded, and can be expanded or copied.",
          "The request-body capture limit is about 8MB, so typical payloads stay intact.",
        ],
      ),
    },
    {
      version: "1.2.0",
      date: "2026-08-22",
      title: {
        zh: "暗夜主题",
        en: "Night theme",
      },
      ...releaseCopy(
        ["工具栏支持切换浅色/暗夜主题，并支持跟随 DevTools 主题自动切换。"],
        ["The toolbar can switch between Light and Night, or follow the DevTools theme."],
      ),
    },
  ],
};

/** Format YYYY-MM-DD for display; always absolute (never “today”). */
export function formatReleaseDate(isoDate: string, locale: "zh" | "en"): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  if (locale === "zh") return `${y}年${m}月${d}日`;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[m - 1]} ${d}, ${y}`;
}
