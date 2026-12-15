import type { Component } from 'vue'
import TIcon from './TIcon.vue'
import TButton from './TButton.vue'
import TButtonGroup from './TButtonGroup.vue'
import TInput from './TInput.vue'
import TTextarea from './TTextarea.vue'
import TSelect from './TSelect.vue'
import TSwitch from './TSwitch.vue'
import TTag from './TTag.vue'
import TDropdown from './TDropdown.vue'
import TTooltip from './TTooltip.vue'
import TSidebar from './TSidebar.vue'
import TBottomNav from './TBottomNav.vue'
import TDateInput from './TDateInput.vue'
import TTimeInput from './TTimeInput.vue'
import TDateTimeInput from './TDateTimeInput.vue'
import TTimePicker from './TTimePicker.vue'
import TTabs from './TTabs.vue'
import TCodeEditor from './TCodeEditor.vue'
import TDatePicker from './TDatePicker.vue'
import TModalBox from './modal/TModalBox.vue'
import TModalBoxHost from './modal/TModalBoxHost.vue'
import TInputModalBox from './modal/TInputModalBox.vue'
import TNotifications from './TNotifications.vue'
import TFormField from './TFormField.vue'
import TTable from './TTable.vue'
import TDataTable from './TDataTable.vue'
import TLoadingOverlay from './TLoadingOverlay.vue'
import TTree from './TTree.vue'
import TEmpty from './TEmpty.vue'
import TBadge from './TBadge.vue'
import TCollapseTransition from './TCollapseTransition.vue'
import TCard from './TCard.vue'
import TCheckbox from './TCheckbox.vue'
import TDiffEditor from './TDiffEditor.vue'
import TSplitPane from './TSplitPane.vue'
import TCopyField from './TCopyField.vue'
import TCopyChip from './TCopyChip.vue'
import TInfoTip from './TInfoTip.vue'
import TLogPane from './TLogPane.vue'
import TPathCrumbs from './TPathCrumbs.vue'
import TFileTree from './TFileTree.vue'
import TAvatar from './TAvatar.vue'
import TBreadcrumbs from './TBreadcrumbs.vue'
import TMetaStrip from './TMetaStrip.vue'
import TActionBar from './TActionBar.vue'
import TAppBar from './TAppBar.vue'
import TConfirmDialog from './modal/TConfirmDialog.vue'
import TPromptDialog from './modal/TPromptDialog.vue'
import TToggleButton from './TToggleButton.vue'
import TLink from './TLink.vue'
import TRadioGroup from './TRadioGroup.vue'
import TFilterPill from './TFilterPill.vue'
import TPeriodPill from './TPeriodPill.vue'
import TEntityPicker from './TEntityPicker.vue'
import TMenu from './TMenu.vue'
import TDialogBody from './modal/TDialogBody.vue'
import TDrawer from './TDrawer.vue'
import TAvatarGroup from './TAvatarGroup.vue'
import TDot from './TDot.vue'
import TSkeleton from './TSkeleton.vue'
import TBanner from './TBanner.vue'
import TDescriptionList from './TDescriptionList.vue'
import TStat from './TStat.vue'
import TMeter from './TMeter.vue'
import TSteps from './TSteps.vue'
import TSectionTitle from './TSectionTitle.vue'
import TSaveBar from './TSaveBar.vue'
import TPager from './TPager.vue'
import TSubList from './TSubList.vue'
import TNavList from './TNavList.vue'
import TCopyButton from './TCopyButton.vue'
import THighlight from './THighlight.vue'
import TImageThumbs from './TImageThumbs.vue'
import TMessageThread from './TMessageThread.vue'

export {
  TIcon,
  TButton,
  TButtonGroup,
  TInput,
  TTextarea,
  TSelect,
  TSwitch,
  TTag,
  TTabs,
  TDropdown,
  TTooltip,
  TSidebar,
  TBottomNav,
  TDateInput,
  TTimeInput,
  TDateTimeInput,
  TTimePicker,
  TCodeEditor,
  TDatePicker,
  TModalBox,
  TModalBoxHost,
  TInputModalBox,
  TNotifications,
  TFormField,
  TTable,
  TDataTable,
  TLoadingOverlay,
  TTree,
  TEmpty,
  TBadge,
  TAvatar,
  TCollapseTransition,
  TCard,
  TCheckbox,
  TDiffEditor,
  TSplitPane,
  TCopyField,
  TCopyChip,
  TInfoTip,
  TLogPane,
  TPathCrumbs,
  TBreadcrumbs,
  TMetaStrip,
  TActionBar,
  TAppBar,
  TFileTree,
  TConfirmDialog,
  TPromptDialog,
  TToggleButton,
  TLink,
  TRadioGroup,
  TFilterPill,
  TPeriodPill,
  TEntityPicker,
  TMenu,
  TDialogBody,
  TDrawer,
  TAvatarGroup,
  TDot,
  TSkeleton,
  TBanner,
  TDescriptionList,
  TStat,
  TMeter,
  TSteps,
  TSectionTitle,
  TSaveBar,
  TPager,
  TSubList,
  TNavList,
  TCopyButton,
  THighlight,
  TImageThumbs,
  TMessageThread,
}

// Plugin registration source of truth. Types are intentionally erased to
// `Component` so the registry value does not depend on per-component prop
// types — that avoids a circular type reference when `GlobalComponents` is
// augmented from this same list (see `../globalComponents.ts`).
export const componentRegistry: Record<string, Component> = {
  TIcon,
  TButton,
  TButtonGroup,
  TInput,
  TTextarea,
  TSelect,
  TSwitch,
  TTag,
  TTabs,
  TDropdown,
  TTooltip,
  TSidebar,
  TBottomNav,
  TDateInput,
  TTimeInput,
  TDateTimeInput,
  TTimePicker,
  TCodeEditor,
  TDatePicker,
  TModalBox,
  TModalBoxHost,
  TInputModalBox,
  TNotifications,
  TFormField,
  TTable,
  TDataTable,
  TLoadingOverlay,
  TTree,
  TEmpty,
  TBadge,
  TAvatar,
  TCollapseTransition,
  TCard,
  TCheckbox,
  TDiffEditor,
  TSplitPane,
  TCopyField,
  TCopyChip,
  TInfoTip,
  TLogPane,
  TPathCrumbs,
  TBreadcrumbs,
  TMetaStrip,
  TActionBar,
  TAppBar,
  TFileTree,
  TConfirmDialog,
  TPromptDialog,
  TToggleButton,
  TLink,
  TRadioGroup,
  TFilterPill,
  TPeriodPill,
  TEntityPicker,
  TMenu,
  TDialogBody,
  TDrawer,
  TAvatarGroup,
  TDot,
  TSkeleton,
  TBanner,
  TDescriptionList,
  TStat,
  TMeter,
  TSteps,
  TSectionTitle,
  TSaveBar,
  TPager,
  TSubList,
  TNavList,
  TCopyButton,
  THighlight,
  TImageThumbs,
  TMessageThread,
}
