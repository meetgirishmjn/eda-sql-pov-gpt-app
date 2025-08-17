export const getStringBetween = (fullString: string, startString: string, endString: string) => {
    const startIndex = fullString.indexOf(startString);

    // If the startString is not found, return an empty string or handle the error
    if (startIndex === -1) {
        return "";
    }

    const adjustedStartIndex = startIndex + startString.length;
    const endIndex = fullString.indexOf(endString, adjustedStartIndex);

    // If the endString is not found after the startString, return the rest of the string or handle the error
    if (endIndex === -1) {
        return fullString.substring(adjustedStartIndex);
    }

    return fullString.substring(adjustedStartIndex, endIndex);
}
