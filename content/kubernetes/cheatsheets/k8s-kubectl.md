## Cluster Operations With `kubectl`
- `kubectl apply -f <file> [-n ns]` applies YAML manifests; `kubectl get <kind> [-n ns] [-l k=v]` lists resources.
- `kubectl describe <kind> <name>` shows status, labels, and Service endpoints; `kubectl logs <pod|deploy/name> --tail=N` prints logs.
- `kubectl scale deployment/<name> --replicas=N` resizes; `kubectl expose deployment/<name> --port=80 --target-port=8080 --type=NodePort` creates a Service.
- `kubectl set image deployment/<name> <container>=<image>` triggers a rollout; `kubectl rollout history|status|undo deployment/<name>` manages revisions.
