package com.ecommerce.config;

import com.ecommerce.entity.*;
import com.ecommerce.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class DataInitializer implements org.springframework.boot.CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        seedUsers();
        Category[] categories = seedCategories();
        seedProducts(categories);
    }

    private void seedUsers() {
        if (userRepository.findByEmail("admin@boutique.tn").isEmpty()) {
            userRepository.save(User.builder()
                    .firstName("Admin").lastName("Boutique")
                    .email("admin@boutique.tn").phone("+216 20 000 000")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ROLE_ADMIN).active(true).build());
        }

        seedClient("Ahmed", "Ben Ali", "client@boutique.tn", "+216 22 111 222",
                "12 Rue de la Liberté", "Tunis", "1000", true);
        seedClient("Sara", "Trabelsi", "sara@boutique.tn", "+216 98 333 444",
                "45 Avenue Habib Bourguiba", "Sfax", "3000", false);
        seedClient("Mohamed", "Gharbi", "mohamed@boutique.tn", "+216 55 777 888",
                "8 Rue du Commerce", "Sousse", "4000", false);
        seedClient("Amira", "Jebali", "amira@boutique.tn", "+216 26 999 000",
                "22 Rue de Carthage", "La Marsa", "2070", false);
    }

    private void seedClient(String firstName, String lastName, String email, String phone,
                            String address, String city, String postalCode, boolean withCart) {
        if (userRepository.findByEmail(email).isPresent()) return;
        User user = userRepository.save(User.builder()
                .firstName(firstName).lastName(lastName)
                .email(email).phone(phone)
                .password(passwordEncoder.encode("client123"))
                .address(address).city(city).postalCode(postalCode)
                .role(Role.ROLE_CLIENT).active(true).build());
        if (withCart) {
            cartRepository.save(Cart.builder().user(user).build());
        }
    }

    private Category[] seedCategories() {
        String[][] data = {
                {"Vêtements", "Mode et habillement pour toute la famille"},
                {"Chaussures", "Sneakers, bottes et sandales tendance"},
                {"Accessoires", "Sacs, montres, bijoux et ceintures"},
                {"Électronique", "Smartphones, gadgets et high-tech"},
                {"Maison", "Décoration, cuisine et équipement"},
                {"Beauté", "Cosmétiques, parfums et soins"}
        };

        Category[] result = new Category[data.length];
        for (int i = 0; i < data.length; i++) {
            final String name = data[i][0];
            final String description = data[i][1];
            result[i] = categoryRepository.findByName(name).orElseGet(() ->
                    categoryRepository.save(Category.builder()
                            .name(name).description(description).active(true).build())
            );
        }
        return result;
    }

    private void seedProducts(Category[] cat) {
        Object[][] products = {
                // Vêtements
                {"T-shirt Premium Coton", "T-shirt 100% coton bio, coupe regular, disponible en plusieurs coloris.", "59.00", "45.00", "120", "TS001", cat[0], "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80", 245L},
                {"Jean Slim Fit Bleu", "Jean stretch confortable, coupe slim moderne.", "129.00", "99.00", "85", "JN002", cat[0], "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80", 189L},
                {"Robe Élégante Soirée", "Robe fluide parfaite pour les occasions spéciales.", "199.00", "159.00", "40", "RB003", cat[0], "https://images.unsplash.com/photo-1595777457583-95e059d581b1?w=600&q=80", 156L},
                {"Pull Oversize Laine", "Pull chaud en laine mérinos, style casual chic.", "89.00", null, "60", "PL004", cat[0], "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80", 98L},
                {"Veste Denim Vintage", "Veste en jean délavé, coupe unisexe.", "145.00", "119.00", "35", "VD005", cat[0], "https://images.unsplash.com/photo-1551028711-00167b16eac5?w=600&q=80", 134L},
                {"Chemise Lin Été", "Chemise légère en lin naturel, idéale pour l'été tunisien.", "75.00", "59.00", "90", "CH006", cat[0], "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80", 76L},
                // Chaussures
                {"Sneakers Sport Pro", "Chaussures running légères avec amorti renforcé.", "169.00", "139.00", "55", "SN007", cat[1], "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80", 312L},
                {"Bottes Cuir Marron", "Bottes en cuir véritable, doublure confort.", "249.00", null, "30", "BT008", cat[1], "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&q=80", 87L},
                {"Sandales Plage", "Sandales confortables et résistantes à l'eau.", "49.00", "39.00", "100", "SD009", cat[1], "https://images.unsplash.com/photo-1603487745931-282a5b443e1b?w=600&q=80", 203L},
                {"Mocassins Classiques", "Mocassins en cuir pour un look professionnel.", "119.00", "95.00", "45", "MC010", cat[1], "https://images.unsplash.com/photo-1533868242527-94a93c1d6377?w=600&q=80", 67L},
                // Accessoires
                {"Sac à Main Cuir", "Sac à main élégant en cuir synthétique premium.", "95.00", "79.00", "70", "SC011", cat[2], "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80", 178L},
                {"Montre Connectée X1", "Montre smart avec GPS, cardio et notifications.", "399.00", "329.00", "25", "MT012", cat[2], "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80", 421L},
                {"Lunettes de Soleil", "Monture polarisée UV400, style aviateur.", "65.00", "49.00", "80", "LG013", cat[2], "https://images.unsplash.com/photo-1572635196233-1594a4753a0c?w=600&q=80", 145L},
                {"Ceinture Cuir Homme", "Ceinture réversible en cuir véritable.", "45.00", null, "95", "CT014", cat[2], "https://images.unsplash.com/photo-1624222247344-550fb60583fd?w=600&q=80", 54L},
                // Électronique
                {"Enceinte Bluetooth", "Enceinte portable waterproof 360° avec bass boost.", "99.00", "79.00", "50", "EN015", cat[3], "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80", 267L},
                {"Écouteurs Sans Fil", "Écouteurs TWS avec réduction de bruit active.", "149.00", "119.00", "65", "EC016", cat[3], "https://images.unsplash.com/photo-1590658268037-6f1900ae1656?w=600&q=80", 389L},
                {"Powerbank 20000mAh", "Batterie externe charge rapide USB-C.", "55.00", "45.00", "120", "PB017", cat[3], "https://images.unsplash.com/photo-1609091839311-9a419f1e4b4f?w=600&q=80", 198L},
                {"Tablette 10 pouces", "Tablette Android Full HD, 64 Go, parfaite pour le streaming.", "499.00", "429.00", "20", "TB018", cat[3], "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80", 112L},
                {"Caméra Action 4K", "Caméra sport étanche avec stabilisation.", "279.00", null, "18", "CA019", cat[3], "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&q=80", 93L},
                // Maison
                {"Lampe Design LED", "Lampe de bureau LED moderne avec variateur.", "79.00", "59.00", "45", "LM020", cat[4], "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80", 134L},
                {"Coussin Déco Velours", "Coussin décoratif en velours, plusieurs coloris.", "35.00", "29.00", "150", "CV021", cat[4], "https://images.unsplash.com/photo-1584100936595-c0654b55a2d2?w=600&q=80", 89L},
                {"Set Casseroles Inox", "Set de 5 casseroles inox avec couvercles.", "189.00", "149.00", "30", "CS022", cat[4], "https://images.unsplash.com/photo-1556909172-54557c005391?w=600&q=80", 67L},
                {"Plante Artificielle", "Plante décorative réaliste pour intérieur.", "42.00", null, "75", "PA023", cat[4], "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=80", 45L},
                // Beauté
                {"Set Cosmétique Visage", "Kit complet nettoyage + hydratation + sérum.", "75.00", "59.00", "90", "BC024", cat[5], "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80", 234L},
                {"Parfum Élégance 100ml", "Eau de parfum notes florales et boisées.", "120.00", "99.00", "40", "PF025", cat[5], "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80", 167L},
                {"Crème Solaire SPF50", "Protection solaire visage et corps, waterproof.", "32.00", "25.00", "200", "CR026", cat[5], "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80", 312L},
                {"Sèche-cheveux Pro", "Sèche-cheveux ionique 2200W professionnel.", "89.00", "69.00", "35", "SC027", cat[5], "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600&q=80", 78L},
                {"Huile Argan Bio", "Huile d'argan 100% pure pour cheveux et peau.", "48.00", null, "110", "HA028", cat[5], "https://images.unsplash.com/photo-1608248597279-f99c9651d0e0?w=600&q=80", 156L},
        };

        for (Object[] p : products) {
            String ref = (String) p[5];
            if (productRepository.findByReference(ref).isPresent()) continue;

            productRepository.save(Product.builder()
                    .name((String) p[0])
                    .description((String) p[1])
                    .price(new BigDecimal((String) p[2]))
                    .discountPrice(p[3] != null ? new BigDecimal((String) p[3]) : null)
                    .stock(Integer.parseInt((String) p[4]))
                    .reference(ref)
                    .category((Category) p[6])
                    .image((String) p[7])
                    .salesCount((Long) p[8])
                    .active(true)
                    .build());
        }
    }
}
