export const scenarios = [
  {
    id: "pobox",
    title: "PO Box Rejection Rule",
    subtitle: "Transaction did not trigger PO Box reject rule",
    ticket: "IPM-29278",
    ruleset: "RULESET_ADDITIONAL_RISK_SCORING",
    ruleName: "Reject PO BOX",
    ruleCode: `($extraction: extraction != null)
eval(
  $extraction.address != null &&
  matchFuzzyTokenized(
    $extraction.address.line1,
    "PO Box",
    80
  ) == true
)`,
    transactions: [
      {
        id: "0ea63209-cd6d-4a64-9ee3-017b751b04f1",
        label: "Transaction A",
        triggered: true,
        facts: {
          "extraction": `{ address: { line1: "441 S CENTER AVE APT 1 PO BOX 1" } }`,
          "address.line1": `"441 S CENTER AVE APT 1 PO BOX 1"`
        },
        steps: [
          { id: 1, condition: "extraction != null", status: "pass", detail: "extraction fact found in transaction" },
          { id: 2, condition: "address != null", status: "pass", detail: "address object present" },
          { id: 3, condition: "address.line1 != null", status: "pass", detail: '"441 S CENTER AVE APT 1 PO BOX 1"' },
          { id: 4, condition: 'matchFuzzyTokenized(address.line1, "PO Box", 80)', status: "pass", detail: "Score: 92% — above threshold of 80%", score: 92, threshold: 80 }
        ],
        finalScore: 100
      },
      {
        id: "d87c809b-15d6-40fa-8d3f-3c88f22e55cd",
        label: "Transaction B",
        triggered: false,
        facts: {
          "extraction": `{ address: { line1: "PO BOX 47" } }`,
          "address.line1": `"PO BOX 47"`
        },
        steps: [
          { id: 1, condition: "extraction != null", status: "pass", detail: "extraction fact found in transaction" },
          { id: 2, condition: "address != null", status: "pass", detail: "address object present" },
          { id: 3, condition: "address.line1 != null", status: "pass", detail: '"PO BOX 47"' },
          { id: 4, condition: 'matchFuzzyTokenized(address.line1, "PO Box", 80)', status: "fail", detail: "Score: 76% — below threshold of 80%", score: 76, threshold: 80 }
        ],
        finalScore: 0,
        rootCause: {
          title: "Fuzzy match score below threshold",
          explanation: `Input "PO BOX 47" scored 76% similarity against "PO Box". The configured threshold is 80%. Short strings tokenize differently than longer addresses containing "PO BOX".`,
          suggestion: `Lower the threshold to 75%, or add a secondary rule using exact match for short strings that are purely a PO Box address.`,
          failedCondition: 'matchFuzzyTokenized(address.line1, "PO Box", 80)',
          inputValue: '"PO BOX 47"',
          normalizedValue: '"PO BOX 47"',
          scoreReturned: "76%",
          requiredThreshold: "80%"
        }
      }
    ],
    comparison: [
      { field: "address.line1", a: "441 S CENTER AVE APT 1 PO BOX 1", b: "PO BOX 47" },
      { field: "Fuzzy score", a: "92%", b: "76%", highlight: true },
      { field: "Threshold", a: "80%", b: "80%" },
      { field: "Result", a: "triggered", b: "not_triggered", highlight: true }
    ]
  },
  {
    id: "riskscore",
    title: "Risk Score Adjustment Rule",
    subtitle: "Risk score not reduced for document expiry warning",
    ticket: "OFCA-15931",
    ruleset: "Workflow 17059",
    ruleName: "Document Expiry Risk Reduction",
    ruleCode: `($usability: usability != null,
 $govtIdVerification: govtIdVerification != null,
 $dataChecks: dataChecks != null,
 $similarity: similarity != null,
 $liveness: liveness != null,
 $imageChecks: imageChecks != null,
 $extraction: extraction != null)
eval(
  $dataChecks.decisionLabel ==
    "DOCUMENT_EXPIRY_WITHIN_CONFIGURED_LIMIT" &&
  $imageChecks.decisionType == "PASSED" &&
  $extraction.decisionType == "PASSED" &&
  $usability.decisionType == "PASSED" &&
  $similarity.decisionType == "PASSED" &&
  $liveness.decisionType == "PASSED" &&
  $govtIdVerification.decisionType == "PASSED"
)`,
    transactions: [
      {
        id: "txn-before-fix",
        label: "Before fix",
        triggered: false,
        facts: {
          "govtIdVerification": '{ decisionType: "PASSED" }',
          "dataChecks": '{ decisionLabel: "DOCUMENT_EXPIRY_WITHIN_CONFIGURED_LIMIT" }',
          "similarity": '{ decisionType: "PASSED" }',
          "liveness": '{ decisionType: "PASSED" }',
          "imageChecks": '{ decisionType: "PASSED" }',
          "extraction": '{ decisionType: "PASSED" }',
          "usabilityList": '[{ category: "ID", decisionType: "PASSED" }, ...]',
          "usability": "NOT FOUND"
        },
        steps: [
          { id: 1, condition: "govtIdVerification != null", status: "pass", detail: "fact present" },
          { id: 2, condition: "dataChecks != null", status: "pass", detail: "fact present" },
          { id: 3, condition: "similarity != null", status: "pass", detail: "fact present" },
          { id: 4, condition: "liveness != null", status: "pass", detail: "fact present" },
          { id: 5, condition: "imageChecks != null", status: "pass", detail: "fact present" },
          { id: 6, condition: "extraction != null", status: "pass", detail: "fact present" },
          { id: 7, condition: "usability != null", status: "fail", detail: "Fact not found — usabilityList exists but usability (singular) does not" }
        ],
        finalScore: 33,
        rootCause: {
          title: "Wrong fact name: usability vs usabilityList",
          explanation: "The rule references $usability (singular) but the transaction stores usability data inside $usabilityList — a collection containing ID, SELFIE, and FACEMAP entries. The singular fact does not exist.",
          suggestion: "Rewrite the rule to bind from $usabilityList and validate each category explicitly.",
          failedCondition: "usability != null",
          inputValue: "undefined",
          availableFact: "usabilityList",
          suggestedFix: `(Usability(categories.contains("ID"),
  decisionType == "PASSED")
  from $usabilityList)
(Usability(categories.contains("SELFIE"),
  decisionType == "PASSED")
  from $usabilityList)
(Usability(categories.contains("FACEMAP"),
  decisionType == "PASSED")
  from $usabilityList)`
        }
      },
      {
        id: "txn-after-fix",
        label: "After fix",
        triggered: true,
        facts: {
          "govtIdVerification": '{ decisionType: "PASSED" }',
          "dataChecks": '{ decisionLabel: "DOCUMENT_EXPIRY_WITHIN_CONFIGURED_LIMIT" }',
          "usabilityList[0]": '{ category: "ID", decisionType: "PASSED" }',
          "usabilityList[1]": '{ category: "SELFIE", decisionType: "PASSED" }',
          "usabilityList[2]": '{ category: "FACEMAP", decisionType: "PASSED" }',
          "similarity": '{ decisionType: "PASSED" }',
          "liveness": '{ decisionType: "PASSED" }',
          "imageChecks": '{ decisionType: "PASSED" }',
          "extraction": '{ decisionType: "PASSED" }'
        },
        steps: [
          { id: 1, condition: "govtIdVerification != null", status: "pass", detail: "PASSED" },
          { id: 2, condition: "dataChecks != null", status: "pass", detail: "DOCUMENT_EXPIRY_WITHIN_CONFIGURED_LIMIT" },
          { id: 3, condition: "similarity != null", status: "pass", detail: "PASSED" },
          { id: 4, condition: "liveness != null", status: "pass", detail: "PASSED" },
          { id: 5, condition: "imageChecks != null", status: "pass", detail: "PASSED" },
          { id: 6, condition: "extraction != null", status: "pass", detail: "PASSED" },
          { id: 7, condition: 'Usability("ID") from usabilityList', status: "pass", detail: "category: ID · PASSED" },
          { id: 8, condition: 'Usability("SELFIE") from usabilityList', status: "pass", detail: "category: SELFIE · PASSED" },
          { id: 9, condition: 'Usability("FACEMAP") from usabilityList', status: "pass", detail: "category: FACEMAP · PASSED" },
          { id: 10, condition: "All conditions satisfied", status: "pass", detail: "Rule triggered — score adjustment applied" }
        ],
        finalScore: 25,
        scoreBreakdown: { base: 33, adjustment: -8, final: 25 }
      }
    ],
    comparison: [
      { field: "usability fact", a: "NOT FOUND", b: "usabilityList (3 entries)", highlight: true },
      { field: "Rule binding", a: "$usability (singular)", b: "$usabilityList (collection)" },
      { field: "Risk score", a: "33 (no change)", b: "25 (−8 applied)", highlight: true },
      { field: "Result", a: "not_triggered", b: "triggered", highlight: true }
    ]
  }
];
