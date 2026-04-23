using System.Collections.Generic;
using System.Linq;
using PharmacyERP.Models.Entities;

namespace PharmacyERP.Services
{
    public class DrugInteractionService
    {
        // Mock database of known severe interactions
        private readonly List<(string DrugA, string DrugB, string Severity, string Description)> _knownInteractions = new()
        {
            // Severe Interactions
            ("warfarin", "aspirin", "High", "Increased risk of severe bleeding."),
            ("sildenafil", "isosorbide", "Severe", "Risk of severe hypotension (low blood pressure)."),
            ("clarithromycin", "simvastatin", "High", "Increased risk of myopathy and rhabdomyolysis."),
            ("amiodarone", "digoxin", "Moderate", "Amiodarone can increase digoxin toxicity."),
            ("ciprofloxacin", "tizanidine", "Severe", "Increased tizanidine toxicity (hypotension, sedation)."),
            ("clopidogrel", "omeprazole", "High", "Omeprazole decreases the cardiovascular benefits of clopidogrel."),
            ("methotrexate", "trimethoprim", "Severe", "Increased risk of bone marrow suppression."),
            ("lithium", "ibuprofen", "High", "Ibuprofen can increase lithium toxicity."),
            ("fluoxetine", "phenelzine", "Severe", "High risk of serotonin syndrome."),
            ("spironolactone", "lisinopril", "Moderate", "Increased risk of hyperkalemia (high blood potassium)."),
            // Moderate / Common Interactions
            ("amoxicillin", "methotrexate", "Moderate", "Penicillins may reduce the excretion of methotrexate, increasing its toxicity."),
            ("levothyroxine", "calcium carbonate", "Moderate", "Calcium can decrease the absorption of levothyroxine. Separate by at least 4 hours."),
            ("metronidazole", "alcohol", "Severe", "Disulfiram-like reaction (nausea, vomiting, flushing). Avoid alcohol."),
            ("azithromycin", "ondansetron", "Moderate", "Increased risk of QT interval prolongation (heart rhythm issue).")
        };

        public List<string> CheckInteractions(IEnumerable<Medicine> cartMedicines)
        {
            var warnings = new List<string>();
            var activeIngredients = cartMedicines
                .Where(m => !string.IsNullOrWhiteSpace(m.ActiveIngredient))
                .Select(m => m.ActiveIngredient.ToLowerInvariant().Trim())
                .ToList();

            // 1. Check for Therapeutic Duplication
            var duplications = activeIngredients
                .GroupBy(a => a)
                .Where(g => g.Count() > 1)
                .Select(g => g.Key);

            foreach (var dup in duplications)
            {
                warnings.Add($"[Duplicate Ingredient]: Multiple medicines contain the same active ingredient '{dup}'.");
            }

            // 2. Check for Drug-Drug Interactions
            for (int i = 0; i < activeIngredients.Count; i++)
            {
                for (int j = i + 1; j < activeIngredients.Count; j++)
                {
                    var drug1 = activeIngredients[i];
                    var drug2 = activeIngredients[j];

                    var interaction = _knownInteractions.FirstOrDefault(x => 
                        (x.DrugA == drug1 && x.DrugB == drug2) || 
                        (x.DrugA == drug2 && x.DrugB == drug1));

                    if (interaction != default)
                    {
                        warnings.Add($"[{interaction.Severity} Interaction]: {drug1} + {drug2} => {interaction.Description}");
                    }
                }
            }

            return warnings;
        }
    }
}
