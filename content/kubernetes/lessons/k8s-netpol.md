---
title: Restricting Traffic With NetworkPolicy
kind: theory_practice
xp: 10
---
=== theory
By default, every Pod in a cluster can connect to every other Pod. A **NetworkPolicy** (`apiVersion: networking.k8s.io/v1`) acts as a Pod-level firewall:
- `spec.podSelector.matchLabels`: which Pods the policy protects.
- `spec.policyTypes`: `["Ingress"]`, `["Egress"]`, or both.
- `spec.ingress[]`: allowed sources (`from[].podSelector`) and destination `ports[]`.
=== task
Complete `netpol.yaml` to create `NetworkPolicy` `db-allow-api` protecting Pods with `app: postgres` (`policyTypes: ["Ingress"]`) so only Pods matching `app: api` can reach TCP port `5432`.
=== hint
Under `ingress[0]`, define `from:` with `- podSelector: { matchLabels: { app: api } }` and `ports:` with `- protocol: TCP` and `port: 5432`.
=== starter
==> netpol.yaml <==
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-allow-api
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    # Allow only app: api on TCP port 5432
=== solution
==> netpol.yaml <==
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-allow-api
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - protocol: TCP
          port: 5432
=== tests
expr | Protects app=postgres Pods with Ingress policyType | (() => { const np = $k8s.get("NetworkPolicy", "db-allow-api"); return !!np && np.spec.podSelector?.matchLabels?.app === "postgres" && (np.spec.policyTypes || []).includes("Ingress"); })()
expr | Allows only app=api Pods on TCP port 5432 | (() => { const rule = $k8s.get("NetworkPolicy", "db-allow-api")?.spec?.ingress?.[0]; return !!rule && rule.from?.[0]?.podSelector?.matchLabels?.app === "api" && rule.ports?.[0]?.protocol === "TCP" && rule.ports?.[0]?.port === 5432; })()
