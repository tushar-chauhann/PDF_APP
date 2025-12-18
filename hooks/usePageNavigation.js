// hooks/usePageNavigation.js

export default function usePageNavigation(
  navigation,
  totalPages,
  selectedPages,
  pdfPages,
  filename,
  signaturesApplied,
  currentPageWithSignatures
) {
  const navigateToPageSelection = () => {
    navigation.navigate("PageSelection", {
      totalPages,
      selectedPages,
      pdfPages,
      filename,
      signaturesApplied,
      currentPageWithSignatures,
    });
  };

  return { navigateToPageSelection };
}
