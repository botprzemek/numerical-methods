import { expect } from "chai";
import {
    isStrictlyDiagonallyDominant,
    reorderForNonZeroDiagonal,
} from "@/core/MatrixUtils";

describe("reorderForNonZeroDiagonal", () => {
    it("should not reorder when all diagonal elements are already non-zero", () => {
        const A = [
            [1, 10],
            [10, 1],
        ];
        const b = [11, 11];

        const res = reorderForNonZeroDiagonal(A, b);
        expect(res).to.not.be.null;
        expect(res!.reordered).to.equal(false);
        expect(res!.rowOrder).to.deep.equal([0, 1]);
        expect(res!.matrix).to.deep.equal(A);
        expect(res!.vector).to.deep.equal(b);
    });

    it("should swap rows to eliminate zero on the diagonal in a 2x2 system", () => {
        const A = [
            [0, 2],
            [2, 4],
        ];
        const b = [3, 6];

        const res = reorderForNonZeroDiagonal(A, b);
        expect(res).to.not.be.null;
        expect(res!.reordered).to.equal(true);
        expect(res!.rowOrder).to.deep.equal([1, 0]);
        expect(res!.matrix).to.deep.equal([
            [2, 4],
            [0, 2],
        ]);
        expect(res!.vector).to.deep.equal([6, 3]);
    });

    it("should prefer a strictly diagonally dominant permutation when multiple valid permutations exist", () => {
        // Row 0: [0, 1, 5], Row 1: [5, 1, 0], Row 2: [1, 5, 1]
        // Dominant order is [Row 1, Row 2, Row 0]
        const A = [
            [0, 1, 5],
            [5, 1, 0],
            [1, 5, 1],
        ];
        const b = [10, 20, 30];

        const res = reorderForNonZeroDiagonal(A, b);
        expect(res).to.not.be.null;
        expect(res!.reordered).to.equal(true);
        expect(res!.rowOrder).to.deep.equal([1, 2, 0]);
        expect(isStrictlyDiagonallyDominant(res!.matrix)).to.equal(true);
        expect(res!.vector).to.deep.equal([20, 30, 10]);
    });

    it("should return null when no permutation can remove zeros from the diagonal", () => {
        const A = [
            [0, 0, 1],
            [0, 0, 2],
            [3, 4, 5],
        ];
        const b = [1, 2, 3];

        const res = reorderForNonZeroDiagonal(A, b);
        expect(res).to.be.null;
    });

    it("should handle larger matrices (n > 8) via bipartite matching", () => {
        const n = 10;
        // Cyclic shift of identity matrix: every diagonal element is 0
        const A = Array.from({ length: n }, (_, r) =>
            Array.from({ length: n }, (_, c) => (c === (r + 1) % n ? 5 : 0)),
        );
        const b = Array.from({ length: n }, (_, r) => r + 1);

        const res = reorderForNonZeroDiagonal(A, b);
        expect(res).to.not.be.null;
        expect(res!.reordered).to.equal(true);
        for (let i = 0; i < n; i++) {
            expect(res!.matrix[i]![i]).to.equal(5);
        }
    });
});
