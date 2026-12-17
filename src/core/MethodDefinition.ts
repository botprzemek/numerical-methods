import { defineAsyncComponent, type Component } from "vue";
import type { MethodDefinition, MethodStrategy } from "@/types";

export class MethodDefinitionBuilder {
    private id!: string;
    private name!: string;
    private categoryId!: string;
    private strategyLoader!: () => Promise<
        new () => MethodStrategy<any, any, any, any>
    >;
    private viewLoader!: () => Promise<{ default: Component }>;
    private eagerView?: Component;

    static create(): MethodDefinitionBuilder {
        return new MethodDefinitionBuilder();
    }

    withId(id: string): this {
        this.id = id;
        return this;
    }

    withName(name: string): this {
        this.name = name;
        return this;
    }

    inCategory(categoryId: string): this {
        this.categoryId = categoryId;
        return this;
    }

    withStrategyPath(method: string): this {
        this.strategyLoader = () =>
            import(`@/core/methods/${this.categoryId}/${method}.ts`).then(
                (m) => m[`${method}Strategy`],
            );
        return this;
    }

    withViewPath(method: string): this {
        this.viewLoader = () =>
            import(
                `@/components/views/strategies/${this.categoryId}/${method}.vue`
            );
        return this;
    }

    withStrategy(
        loader: () => Promise<new () => MethodStrategy<any, any, any, any>>,
    ): this {
        this.strategyLoader = loader;
        return this;
    }

    withView(loader: () => Promise<{ default: Component }>): this {
        this.viewLoader = loader;
        return this;
    }

    withEagerView(component: Component): this {
        this.eagerView = component;
        return this;
    }

    build(): MethodDefinition {
        if (
            !this.id ||
            !this.name ||
            !this.categoryId ||
            !this.strategyLoader ||
            (!this.viewLoader && !this.eagerView)
        ) {
            throw new Error(`Incomplete MethodDefinition configuration`);
        }

        return {
            id: this.id,
            name: this.name,
            categoryId: this.categoryId,
            getStrategy: this.strategyLoader,
            view: this.eagerView ?? defineAsyncComponent(this.viewLoader),
        };
    }
}
