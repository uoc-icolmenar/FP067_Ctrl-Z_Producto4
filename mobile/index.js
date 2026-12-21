import { registerRootComponent } from "expo";

import App from './App';
import { registerBackgroundHandler } from "./src/services/notifications";

registerBackgroundHandler();

registerRootComponent(App);
