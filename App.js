import { NavigationContainer } from '@react-navigation/native';
import TabNavigator from './src/navigation/TabNavigator';
import { useEffect } from "react";
import * as NavigationBar from "expo-navigation-bar"; // <-- IMPORTANTE

export default function App() {

  useEffect(() => {
    NavigationBar.setVisibilityAsync("hidden");        // Oculta a barra inferior
    NavigationBar.setBehaviorAsync("overlay-swipe");   // Só aparece quando desliza
  }, []);

  return (
    <NavigationContainer>
      <TabNavigator />
    </NavigationContainer>
  );
}
