import AutoScroll from '@homielab/react-native-auto-scroll';
import {
    BookOpen,
    Briefcase,
    Calendar,
    Camera,
    ClipboardList,
    Coffee,
    FileText,
    FolderOpen,
    Headphones,
    Keyboard,
    Laptop,
    Lightbulb,
    Monitor,
    Mouse,
    Package,
    Pen,
    Printer,
    Scissors,
    Smartphone,
    Wifi
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

const iconData = [
  Package,
  Printer,
  ClipboardList,
  Coffee,
  Pen,
  Briefcase,
  Smartphone,
  FolderOpen,
  Scissors,
  Laptop,
  Calendar,
  BookOpen,
  FileText,
  Headphones,
  Monitor,
  Keyboard,
  Mouse,
  Camera,
  Lightbulb,
  Wifi,
];

const ProductSlider = () => {
  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < iconData.length; i += 4) {
      result.push(iconData.slice(i, i + 4));
    }
    return result;
  }, []);

  return (
    <View pointerEvents="none">
      <AutoScroll duration={10000} endPaddingWidth={0} style={styles.autoScroll}>
        <View style={styles.gridContainer}>
          {rows.map((row, index) => (
            <MemoizedRow key={index} row={row} rowIndex={index} />
          ))}
        </View>
      </AutoScroll>
    </View>
  );
};

const Row = ({ row, rowIndex }) => {
  return (
    <View style={styles.row}>
      {row?.map((IconComponent, iconIndex) => {
        const horizontalShift = rowIndex % 2 === 0 ? -18 : 18;
        return (
          <View
            key={iconIndex}
            style={[
              styles.itemContainer,
              { transform: [{ translateX: horizontalShift }] },
            ]}
          >
            <View style={styles.iconWrapper}>
              <IconComponent size={32} color="#6B7280" strokeWidth={1.5} />
            </View>
          </View>
        );
      })}
    </View>
  );
};

const MemoizedRow = React.memo(Row);

const styles = StyleSheet.create({
  autoScroll: {
    position: 'absolute',
    zIndex: -2,
  },
  gridContainer: {
    justifyContent: 'center',
    overflow: 'visible',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  itemContainer: {
    marginBottom: 12,
    marginHorizontal: 10,
    width: screenWidth * 0.26,
    height: screenWidth * 0.26,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    borderRadius: 25,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 64,
    height: 64,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProductSlider;