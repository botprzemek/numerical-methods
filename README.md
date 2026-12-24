# Numerical Methods - [View here](https://numerical-methods.botprzemek.workers.dev/)

Application for learning numerical methods, error theory, and linear system perturbation analysis. Made in collaboration with Applied Mathematics students from the Silesian University of Technology (POLSL).

## Featured methods

### Error theory

- Absolute, relative & percentage Error,
- Error propagation,

### Linear equations

- Gaussian elimination,
- LU decomposition,
- Iterative solvers - Jacobi, GaussSeidel and SOR,

### Perturbation & error bound analysis

- **Direct Methods (`LinearPerturbationResearch`)**: Analyzes sensitivity to perturbations $\Delta A$ and $\Delta b$, condition number $\kappa(A)$, theoretical error bounds, and per-component comparisons.
- **Iterative Methods (`IterativeErrorResearch`)**: Computes method-independent lower/upper bounds and iteration-matrix $G$ upper bound when $\|G\| < 1$ across $\ell_\infty$ and $\ell_1$ norms.

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run unit tests
npm run test

# Run type-aware linter
npm run lint

# Format source files
npm run format

# Deploy preview / production to Cloudflare
npm run preview
npm run deploy
```
