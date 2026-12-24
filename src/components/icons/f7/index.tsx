import { forwardRef, type SVGProps } from "react";
import * as p from "./paths";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  size?: number | string;
  /** Any value but "none" draws the filled variant (when there is one) in that colour. */
  fill?: string;
  /** Accepted for call-site compatibility; the art is filled outlines with a fixed weight. */
  strokeWidth?: number | string;
}

/** Extra room around the 56×56 art; chevrons fill the box more than other glyphs and look oversized without it. */
const PAD_CHEVRON = 10;

function icon(name: string, outline: string, filled = outline, pad = 0) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(
    ({ size = 24, fill = "none", strokeWidth: _strokeWidth, ...props }, ref) => {
      const isFilled = fill !== "none";
      return (
        <svg
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`${-pad} ${-pad} ${56 + pad * 2} ${56 + pad * 2}`}
          width={size}
          height={size}
          aria-hidden={props["aria-label"] ? undefined : true}
          focusable="false"
          {...props}
        >
          <path d={isFilled ? filled : outline} fill={isFilled ? fill : "currentColor"} stroke="none" />
        </svg>
      );
    },
  );
  Icon.displayName = `F7Icon(${name})`;
  return Icon;
}

// Framework7 Icons (https://framework7.io/icons/), named by what they mean in this UI.
export const AppWindow = /* @__PURE__ */ icon("macwindow", p.macwindow);
export const ArrowDownCircle = /* @__PURE__ */ icon("arrow_down_circle", p.arrow_down_circle);
export const ArrowRight = /* @__PURE__ */ icon("arrow_right", p.arrow_right);
export const ArrowUpRight = /* @__PURE__ */ icon("arrow_up_right", p.arrow_up_right);
export const Award = /* @__PURE__ */ icon("rosette", p.rosette);
export const Bell = /* @__PURE__ */ icon("bell", p.bell);
export const Bookmark = /* @__PURE__ */ icon("bookmark", p.bookmark, p.bookmark_fill);
export const Briefcase = /* @__PURE__ */ icon("briefcase", p.briefcase);
export const Camera = /* @__PURE__ */ icon("camera", p.camera);
export const Carousel = /* @__PURE__ */ icon("square_fill_on_square_fill", p.square_fill_on_square_fill);
export const ChartNoAxesColumn = /* @__PURE__ */ icon("chart_bar", p.chart_bar);
export const Check = /* @__PURE__ */ icon("checkmark", p.checkmark);
export const CheckCircle2 = /* @__PURE__ */ icon("checkmark_circle", p.checkmark_circle);
export const ChevronDown = /* @__PURE__ */ icon("chevron_down", p.chevron_down, undefined, PAD_CHEVRON);
export const ChevronLeft = /* @__PURE__ */ icon("chevron_left", p.chevron_left, undefined, PAD_CHEVRON);
export const ChevronRight = /* @__PURE__ */ icon("chevron_right", p.chevron_right, undefined, PAD_CHEVRON);
export const Clock = /* @__PURE__ */ icon("clock", p.clock);
export const Compass = /* @__PURE__ */ icon("compass", p.compass);
export const ContactIcon = /* @__PURE__ */ icon("person_crop_circle", p.person_crop_circle);
export const Copy = /* @__PURE__ */ icon("doc_on_doc", p.doc_on_doc);
export const Cpu = /* @__PURE__ */ icon("desktopcomputer", p.desktopcomputer);
export const Download = /* @__PURE__ */ icon("square_arrow_down", p.square_arrow_down);
export const ExternalLink = /* @__PURE__ */ icon("arrow_up_right_square", p.arrow_up_right_square);
export const Film = /* @__PURE__ */ icon("film", p.film);
export const Filter = /* @__PURE__ */ icon("line_horizontal_3_decrease", p.line_horizontal_3_decrease);
export const Flag = /* @__PURE__ */ icon("flag", p.flag);
export const Folder = /* @__PURE__ */ icon("folder", p.folder);
export const GripHorizontal = /* @__PURE__ */ icon("line_horizontal_3", p.line_horizontal_3);
export const Heart = /* @__PURE__ */ icon("heart", p.heart, p.heart_fill);
export const Home = /* @__PURE__ */ icon("house", p.house);
export const InfoCircle = /* @__PURE__ */ icon("info_circle", p.info_circle);
export const Instagram = /* @__PURE__ */ icon("logo_instagram", p.logo_instagram);
export const Keyboard = /* @__PURE__ */ icon("keyboard", p.keyboard);
export const Layers = /* @__PURE__ */ icon("square_stack_3d_up", p.square_stack_3d_up);
export const LayoutGrid = /* @__PURE__ */ icon("square_grid_2x2", p.square_grid_2x2);
export const Link2 = /* @__PURE__ */ icon("link", p.link);
export const List = /* @__PURE__ */ icon("list_bullet", p.list_bullet);
export const ListMusic = /* @__PURE__ */ icon("music_note_list", p.music_note_list);
export const Loader2 = /* @__PURE__ */ icon("arrow_2_circlepath", p.arrow_2_circlepath);
export const Lock = /* @__PURE__ */ icon("lock", p.lock);
export const Mail = /* @__PURE__ */ icon("envelope", p.envelope);
export const Maximize2 = /* @__PURE__ */ icon("arrow_up_left_arrow_down_right", p.arrow_up_left_arrow_down_right);
export const Menu = /* @__PURE__ */ icon("line_horizontal_3", p.line_horizontal_3);
export const MessageCircle = /* @__PURE__ */ icon("bubble_left", p.bubble_left, p.bubble_left_fill);
export const Minimize = /* @__PURE__ */ icon("arrow_down_right_arrow_up_left", p.arrow_down_right_arrow_up_left);
export const Monitor = /* @__PURE__ */ icon("desktopcomputer", p.desktopcomputer);
export const MoreHorizontal = /* @__PURE__ */ icon("ellipsis", p.ellipsis);
export const Music = /* @__PURE__ */ icon("music_note", p.music_note);
export const Pause = /* @__PURE__ */ icon("pause", p.pause, p.pause_fill);
export const Pin = /* @__PURE__ */ icon("pin", p.pin, p.pin_fill);
export const PinOff = /* @__PURE__ */ icon("pin_slash", p.pin_slash);
export const Play = /* @__PURE__ */ icon("play", p.play, p.play_fill);
export const Plus = /* @__PURE__ */ icon("plus", p.plus);
export const PlusCircle = /* @__PURE__ */ icon("plus_circle", p.plus_circle);
export const Repeat = /* @__PURE__ */ icon("repeat", p.repeat);
export const RotateCcw = /* @__PURE__ */ icon("arrow_counterclockwise", p.arrow_counterclockwise);
export const Search = /* @__PURE__ */ icon("search", p.search);
export const Share = /* @__PURE__ */ icon("square_arrow_up", p.square_arrow_up);
export const Shuffle = /* @__PURE__ */ icon("shuffle", p.shuffle);
export const Sidebar = /* @__PURE__ */ icon("sidebar_left", p.sidebar_left);
export const SkipBack = /* @__PURE__ */ icon("backward_end", p.backward_end, p.backward_end_fill);
export const SkipForward = /* @__PURE__ */ icon("forward_end", p.forward_end, p.forward_end_fill);
export const Sliders = /* @__PURE__ */ icon("slider_horizontal_3", p.slider_horizontal_3);
export const TrendingUp = /* @__PURE__ */ icon("graph_square", p.graph_square);
export const Users = /* @__PURE__ */ icon("person_2", p.person_2);
export const Volume2 = /* @__PURE__ */ icon("speaker_2", p.speaker_2);
export const VolumeX = /* @__PURE__ */ icon("speaker_slash", p.speaker_slash);
export const X = /* @__PURE__ */ icon("xmark", p.xmark);

// Workspace pages: shared by the sidebar, the pinned widget and command search.
export const AboutIcon = ContactIcon;
export const WorkIcon = Layers;
export const ServicesIcon = /* @__PURE__ */ icon("globe", p.globe);
export const WritingIcon = /* @__PURE__ */ icon("doc_text", p.doc_text);
export const GearIcon = /* @__PURE__ */ icon("gamecontroller", p.gamecontroller);
