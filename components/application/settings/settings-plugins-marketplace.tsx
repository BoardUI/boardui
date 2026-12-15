"use client";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { RiCheckLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { SearchField } from "@/components/base/search-field/search-field";
import { SpinnerGlyph } from "@/components/base/spinner/spinner";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { cx } from "@/utils/cx";
import { PLUGIN_CATALOG, PLUGIN_CATEGORIES, type Plugin, type PluginCategory } from "./settings-plugins-data";
import { PluginTile, PluginsEmptyState } from "./settings-plugins-parts";

/**
 * The Plugins page's marketplace: a dialog over the settings modal with a
 * search, category pills and the catalog. Installing shows a short busy
 * state (owned by the page, so it finishes even if the dialog closes), then
 * the plugin joins the installed list and its button reads "Installed". A
 * search that finds nothing offers to clear it.
 *
 * `initialQuery` seeds the search each time it opens ("Show in
 * marketplace" on an installed plugin passes its name).
 */

function MarketplaceRow({
  plugin,
  installed,
  installing,
  onInstall,
}: {
  plugin: Plugin;
  installed: boolean;
  installing: boolean;
  onInstall: () => void;
}) {
  const localize = useTemplateCopy();
  return localize((
    <li className="flex w-full items-center gap-3 border-b border-separator-border py-3 pe-3 last:border-b-0">
      <PluginTile plugin={plugin} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <p className="min-w-0 text-body-medium text-text-primary [overflow-wrap:anywhere] sm:truncate">{plugin.name}</p>
          <p className="min-w-0 truncate text-body-2-regular text-text-tertiary">{`Published by ${plugin.publisher}`}</p>
        </div>
        <p className="text-body-2-regular text-text-secondary">{plugin.description}</p>
      </div>
      {installed ? (
        <span className="inline-flex h-8 shrink-0 items-center gap-1 px-1 text-body-2-medium text-text-secondary">
          <RiCheckLine className="size-4 shrink-0 text-state-success-text" aria-hidden />
          Installed
        </span>
      ) : (
        <Button
          variant="secondary"
          size="small"
          aria-busy={installing || undefined}
          aria-label={installing ? `Installing the ${localize(plugin.name)} plugin` : `Install the ${localize(plugin.name)} plugin`}
          leadingIcon={installing ? InstallingGlyph : undefined}
          onClick={installing ? undefined : onInstall}
          className="shrink-0"
        >
          {installing ? "Installing" : "Install"}
        </Button>
      )}
    </li>
  ));
}

/** Spinner sized for Button's icon slot, in the accent colour on the secondary button. */
function InstallingGlyph({ className }: { className?: string }) {
  return <SpinnerGlyph size="sm" className={cx(className, "text-accent-500")} />;
}

export function PluginsMarketplace({
  isOpen,
  onOpenChange,
  initialQuery = "",
  installedIds,
  installingIds,
  onInstall,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  initialQuery?: string;
  installedIds: string[];
  installingIds: string[];
  onInstall: (plugin: Plugin) => void;
}) {
  const localize = useTemplateCopy();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<"all" | PluginCategory>("all");
  const [seed, setSeed] = useState({ isOpen, initialQuery });

  // Each opening starts from its own search, on All.
  if (seed.isOpen !== isOpen || seed.initialQuery !== initialQuery) {
    setSeed({ isOpen, initialQuery });
    if (isOpen) {
      setQuery(initialQuery);
      setCategory("all");
    }
  }

  const term = query.trim().toLowerCase();
  const results = PLUGIN_CATALOG.filter(
    (plugin) =>
      (category === "all" || plugin.category === category) &&
      (term === "" ||
        plugin.name.toLowerCase().includes(term) ||
        plugin.publisher.toLowerCase().includes(term) ||
        plugin.description.toLowerCase().includes(term)),
  );

  return localize((
    // A fixed height, so filtering never makes the dialog jump; it still
    // shrinks to fit a short screen.
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg" className="h-[640px]">
      {({ close }) => (
        <>
          <ModalHeader
            closeLabel={localize("Close")}
            title="Plugin marketplace"
            description="Add tools to the desktop app. You can turn off or remove any plugin later."
          />
          {/* Outside the header, so the search runs the full width of the
              list instead of stopping short of the close button. */}
          <div className="flex shrink-0 flex-col gap-2 px-4 pt-px">
            <SearchField
              aria-label="Search plugins"
              placeholder="Search plugins"
              size="small"
              value={query}
              onChange={setQuery}
            />
            <PillTabList
              aria-label="Plugin category"
              className="-mx-1 flex w-[calc(100%+8px)] overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {PLUGIN_CATEGORIES.map((option) => (
                <PillTab
                  key={option.id}
                  variant="gray"
                  isSelected={option.id === category}
                  onSelect={() => setCategory(option.id)}
                >
                  {option.label}
                </PillTab>
              ))}
            </PillTabList>
          </div>
          <ModalBody>
            {results.length === 0 ? (
              <PluginsEmptyState
                title={term ? `No plugins match “${query.trim()}”` : "Nothing here yet"}
                description={
                  category === "all"
                    ? "Try a shorter word, or search by publisher."
                    : "Try another word, or look in All."
                }
              >
                {term && (
                  <Button variant="secondary" size="small" onClick={() => setQuery("")}>
                    Clear search
                  </Button>
                )}
                {category !== "all" && (
                  <Button variant="secondary" size="small" onClick={() => setCategory("all")}>
                    Show all
                  </Button>
                )}
              </PluginsEmptyState>
            ) : (
              <ul
                aria-label="Plugins"
                className="flex w-full flex-col rounded-2xl bg-background-secondary-default ps-3"
              >
                {results.map((plugin) => (
                  <MarketplaceRow
                    key={plugin.id}
                    plugin={plugin}
                    installed={installedIds.includes(plugin.id)}
                    installing={installingIds.includes(plugin.id)}
                    onInstall={() => onInstall(plugin)}
                  />
                ))}
              </ul>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              Done
            </Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  ));
}
