import registry from '../registry';
import { buttonComponent } from './button';
import { heroBannerComponent } from './hero-banner';
import { productCardComponent } from './product-card';
import { featureBoxComponent } from './feature-box';

// Register all components
registry.register(buttonComponent);
registry.register(heroBannerComponent);
registry.register(productCardComponent);
registry.register(featureBoxComponent);

export default registry;