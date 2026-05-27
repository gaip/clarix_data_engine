# Datensicherheit & Compliance: Nexus PM Tool (EKZPPM)

Dieses Dokument beschreibt die Sicherheitsarchitektur des Nexus PM Tools und beantwortet spezifische Fragen zur Datensicherheit, insbesondere wie verhindert wird, dass Daten nach außen gelangen, sowie die Handhabung von IP-Adressen.

## 1. Wie wird gewährleistet, dass keine Daten nach außen kommen?

Das PM Tool wurde nach dem Prinzip "Security-by-Design" auf der Microsoft Azure Cloud (Region West Europe / Schweiz) aufgebaut. Folgende Mechanismen garantieren die strikte Datenisolation:

### A. KI-Sicherheit (Azure OpenAI)
- **Kein Training öffentlicher Modelle:** Das Tool nutzt Azure OpenAI (GPT-4) von Microsoft. Im Gegensatz zum öffentlichen ChatGPT von OpenAI werden die Prompts und Unternehmensdaten **nicht** verwendet, um Basismodelle zu trainieren.
- **Mandantenisolation:** Alle Eingaben, Ausgaben und Trainingsdaten verbleiben isoliert im spezifischen Azure-Tenant des Kunden. Die Daten verlassen die vertrauenswürdige Azure-Umgebung niemals in Richtung des öffentlichen Internets oder anderer OpenAI-Dienste.

### B. Netzwerk- & Infrastruktur-Isolation (VNet)
- **Virtual Network (VNet):** Die gesamte Anwendung (Frontend, FastAPI Backend, PostgreSQL Datenbank) wird in einem geschlossenen virtuellen Netzwerk (Azure VNet) betrieben.
- **Kein öffentlicher Datenbankzugriff:** Die PostgreSQL-Datenbank hat keinen öffentlichen Endpunkt. Sie ist nur netzwerkintern vom Backend aus erreichbar.
- **Egress-Kontrolle (Outbound Traffic):** Über Network Security Groups (NSGs) und Azure Firewall wird der ausgehende Datenverkehr (Egress) strikt blockiert. Das Backend kann nur mit explizit freigegebenen Diensten (z.B. Jira API, SAP S/4HANA, Azure OpenAI) kommunizieren. Ein unautorisierter Datenabfluss (Data Exfiltration) wird netzwerktechnisch unterbunden.

### C. Authentifizierung & Autorisierung
- **Microsoft Entra ID (Azure AD):** Der Zugriff auf das Tool ist ausschließlich für authentifizierte Benutzer des Unternehmens-Tenants möglich. Single Sign-On (SSO) und Multi-Faktor-Authentifizierung (MFA) greifen automatisch.

### D. Verschlüsselung
- **At-Rest:** Alle ruhenden Daten in der PostgreSQL-Datenbank sind standardmäßig mit AES-256 verschlüsselt.
- **In-Transit:** Jegliche Kommunikation (zwischen Nutzer und Tool sowie zwischen den internen Microservices) erfolgt zwingend über verschlüsselte TLS 1.2/1.3 Verbindungen.

---

## 2. Gibt es eine IP, die man testen kann (z.B. für Whitelisting)?

**Ja, das ist möglich.** 

Da das System aktuell auf **Azure Container Apps** läuft, gibt es zwei IP-relevante Szenarien für den Kunden:

1. **Inbound-IP (Für den Zugriff auf das PM Tool):**
   Das Frontend erhält eine statische IP-Adresse über das Azure API Management oder den Azure Front Door Service. Wenn der Kunde testen möchte, ob das Tool aus dem Firmennetzwerk erreichbar ist, können wir diese statische IP (oder die URL `nexus.ekz.ch`) bereitstellen.
   
2. **Outbound-IP (Für das Whitelisting in internen Systemen wie SAP oder Jira):**
   Wenn das PM Tool auf interne Systeme des Kunden zugreifen muss (z.B. SAP S/4HANA OData APIs hinter einer Firewall), benötigt die Firewall des Kunden die feste IP-Adresse unseres Tools. 
   - Wir konfigurieren dafür ein **NAT Gateway** oder eine **Azure Firewall** im VNet des PM Tools.
   - Dadurch erhält das PM Tool eine **einzelne, statische Egress-IP-Adresse**, die der Kunde in seiner Firewall whitelisten ("freischalten") kann.
   
**Nächster Schritt bzgl. IP:** Sobald die Infrastruktur (IaC / Bicep) für die dedizierte Zielumgebung deployed wird, wird diese statische IP-Adresse generiert und kann dem Netzwerk-Team des Kunden zum Testen übergeben werden.
