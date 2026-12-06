## Final Challenges Checklist
- **Zero endpoints?** Verify `Service.spec.selector`, `Deployment.spec.template.metadata.labels`, `targetPort`, and matching `metadata.namespace`.
- **CreateContainerConfigError?** Verify every `configMapRef`, `secretRef`, `configMapKeyRef`, and `secretKeyRef` name and namespace exists.
- **Incident rollback**: inspect `kubectl logs`, revert with `kubectl rollout undo`, scale capacity, and verify `kubectl describe svc`.
