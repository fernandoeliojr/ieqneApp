import { Tabs } from 'expo-router';
import { Home, Calendar, Heart, User, MoreHorizontal, Lock } from 'lucide-react-native';
import { View, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { useAuth } from '../../context/AuthContext';

export default function TabLayout() {
  const { isAuthenticated } = useAuth();

  const renderIcon = (Icon: any, color: any, size: number, locked: boolean) => {
    const iconColor = color ?? '#999';
    const iconStyle = { marginTop: Platform.OS === 'android' ? 5 : 0 };

    if (!locked) {
      return <View style={iconStyle}><Icon color={iconColor} size={size} /></View>;
    }
    return (
      <View style={[styles.lockedIconContainer, iconStyle]}>
        <Icon color={iconColor} size={size} />
        <View style={styles.lockBadge}>
          <Lock color="#fff" size={10} />
        </View>
      </View>
    );
  };

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          position: 'absolute',
          bottom: 35,
          marginHorizontal: 30,
          elevation: 0,
          backgroundColor: 'transparent',
          borderRadius: 30,
          height: 70,
          overflow: 'hidden',
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 10,
          },
          shadowOpacity: 0.25,
          shadowRadius: 3.5,
        },
        tabBarBackground: () => (
          <BlurView
            intensity={Platform.OS === 'android' ? 50 : 80}
            tint="light"
            style={[StyleSheet.absoluteFill, { backgroundColor: Platform.OS === 'android' ? 'rgba(255, 255, 255, 0.7)' : 'transparent' }]}
          />
        ),
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#5C6BC0',
        tabBarInactiveTintColor: '#999',
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: Platform.OS === 'ios' ? 10 : 0,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
          marginTop: Platform.OS === 'ios' ? 0 : 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color, size }) => renderIcon(Home, color, size, false),
        }}
      />
      <Tabs.Screen
        name="agenda"
        options={{
          title: 'Agenda',
          headerShown: false,
          tabBarIcon: ({ color, size }) => renderIcon(Calendar, color, size, false),
        }}
      />
      <Tabs.Screen
        name="contribua"
        options={{
          title: 'Contribua',
          headerShown: false,
          tabBarIcon: ({ color, size }) => renderIcon(Heart, color, size, !isAuthenticated),
        }}
        listeners={{
          tabPress: (e) => {
            if (!isAuthenticated) {
              e.preventDefault();
            }
          },
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          headerShown: false,
          tabBarIcon: ({ color, size }) => renderIcon(User, color, size, !isAuthenticated),
        }}
        listeners={{
          tabPress: (e) => {
            if (!isAuthenticated) {
              e.preventDefault();
            }
          },
        }}
      />
      <Tabs.Screen
        name="mais"
        options={{
          title: 'Mais',
          headerShown: false,
          tabBarIcon: ({ color, size }) => renderIcon(MoreHorizontal, color, size, !isAuthenticated),
        }}
        listeners={{
          tabPress: (e) => {
            if (!isAuthenticated) {
              e.preventDefault();
            }
          },
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  lockedIconContainer: {
    position: 'relative',
  },
  lockBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
