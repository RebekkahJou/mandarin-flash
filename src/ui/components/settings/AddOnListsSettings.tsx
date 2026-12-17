import { Text } from 'react-native';

import { useComponentsListSetting } from '../../hooks/useComponentsListSetting';
import { useZhuyinStudy } from '../../hooks/useZhuyinStudy';
import { Checkboxes } from '../Checkboxes';
import { settingsStyles } from './settingsStyles';

const ADD_ON_LISTS_HINT =
  'Lists of the building blocks of written Chinese. They show under "Word basics" on the "Word lists" and "Practice" tabs.';

const COMPONENTS_LIST_OPTION = 'componentsList';
const COMPONENTS_LIST_OPTIONS = [
  {
    value: COMPONENTS_LIST_OPTION,
    label: '"Radicals" list: the parts characters are built from, with their meanings',
  },
];

const LEARN_ZHUYIN_OPTION = 'learnZhuyin';
const LEARN_ZHUYIN_OPTIONS = [
  {
    value: LEARN_ZHUYIN_OPTION,
    label: 'Learn Zhuyin: adds a "Zhuyin" list of the 37 symbols and tone marks',
  },
];

/** Settings' Add-on lists page: the Radicals and Zhuyin lists, each turned on here. */
export function AddOnListsSettings() {
  const componentsList = useComponentsListSetting();
  const zhuyinStudy = useZhuyinStudy();
  const componentsListSelection = new Set(componentsList.isOn ? [COMPONENTS_LIST_OPTION] : []);
  const learnZhuyinSelection = new Set(zhuyinStudy.isOn ? [LEARN_ZHUYIN_OPTION] : []);
  const componentsListChoice = componentsList.isOffered ? (
    <Checkboxes
      options={COMPONENTS_LIST_OPTIONS}
      selectedValues={componentsListSelection}
      onToggle={componentsList.toggle}
    />
  ) : null;
  const learnZhuyinChoice = zhuyinStudy.isOffered ? (
    <Checkboxes
      options={LEARN_ZHUYIN_OPTIONS}
      selectedValues={learnZhuyinSelection}
      onToggle={zhuyinStudy.toggle}
    />
  ) : null;
  return (
    <>
      <Text style={settingsStyles.hint}>{ADD_ON_LISTS_HINT}</Text>
      {componentsListChoice}
      {learnZhuyinChoice}
    </>
  );
}
